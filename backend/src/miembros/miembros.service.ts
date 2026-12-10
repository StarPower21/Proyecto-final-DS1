import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { MiembroTablero, RolMiembro } from './miembro-tablero.entity';
import { Tablero } from '../tableros/tablero.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { InvitarMiembroDto } from './dto/invitar-miembro.dto';
import { CambiarRolDto } from './dto/cambiar-rol.dto';
import { PermisosService, SOLO_ADMIN } from '../common/permisos.service';
import { HistorialService } from '../historial/historial.service';
import { esViolacionUnicidad } from '../common/texto';

const MENSAJE_ULTIMO_ADMIN = 'Debe quedar al menos un administrador en el tablero';

@Injectable()
export class MiembrosService {
  constructor(
    @InjectRepository(MiembroTablero) private readonly miembros: Repository<MiembroTablero>,
    private readonly dataSource: DataSource,
    private readonly permisos: PermisosService,
    private readonly historial: HistorialService,
  ) {}

  async listar(tableroId: number, usuarioId: number) {
    await this.permisos.exigirMiembro(usuarioId, tableroId);
    const miembros = await this.miembros.find({
      where: { tableroId },
      relations: { usuario: true },
      order: { id: 'ASC' },
    });
    return miembros.map((miembro) => this.aDto(miembro));
  }

  async invitar(tableroId: number, actorId: number, datos: InvitarMiembroDto) {
    await this.permisos.exigirRol(actorId, tableroId, SOLO_ADMIN);
    const email = datos.email.trim().toLowerCase();
    try {
      return await this.dataSource.transaction(async (manager) => {
        await this.bloquearTablero(manager, tableroId);
        const invitado = await manager.findOne(Usuario, { where: { email } });
        if (!invitado) {
          throw new HttpException(
            'No existe un usuario registrado con ese email',
            HttpStatus.NOT_FOUND,
          );
        }
        const yaEsMiembro = await manager.exists(MiembroTablero, {
          where: { tableroId, usuarioId: invitado.id },
        });
        if (yaEsMiembro) {
          throw new HttpException('El usuario ya es miembro del tablero', HttpStatus.CONFLICT);
        }
        const miembro = await manager.save(
          manager.create(MiembroTablero, { tableroId, usuarioId: invitado.id, rol: datos.rol }),
        );
        await this.historial.registrar(
          manager,
          tableroId,
          actorId,
          `invitó a ${invitado.nombre} (${invitado.email}) como ${datos.rol}`,
        );
        return this.aDto({ ...miembro, usuario: invitado });
      });
    } catch (error) {
      if (esViolacionUnicidad(error)) {
        throw new HttpException('El usuario ya es miembro del tablero', HttpStatus.CONFLICT);
      }
      throw error;
    }
  }

  async cambiarRol(tableroId: number, actorId: number, usuarioId: number, datos: CambiarRolDto) {
    await this.permisos.exigirRol(actorId, tableroId, SOLO_ADMIN);
    return this.dataSource.transaction(async (manager) => {
      await this.bloquearTablero(manager, tableroId);
      const miembro = await this.obtenerMiembro(manager, tableroId, usuarioId);
      if (miembro.rol === datos.rol) {
        return this.aDto(miembro);
      }
      if (miembro.rol === RolMiembro.ADMIN) {
        await this.exigirOtroAdmin(manager, tableroId);
      }
      const rolAnterior = miembro.rol;
      miembro.rol = datos.rol;
      await manager.save(miembro);
      await this.historial.registrar(
        manager,
        tableroId,
        actorId,
        `cambió el rol de ${miembro.usuario.nombre} de ${rolAnterior} a ${datos.rol}`,
      );
      return this.aDto(miembro);
    });
  }

  async eliminar(tableroId: number, actorId: number, usuarioId: number) {
    await this.permisos.exigirRol(actorId, tableroId, SOLO_ADMIN);
    return this.dataSource.transaction(async (manager) => {
      await this.bloquearTablero(manager, tableroId);
      const miembro = await this.obtenerMiembro(manager, tableroId, usuarioId);
      if (miembro.rol === RolMiembro.ADMIN) {
        await this.exigirOtroAdmin(manager, tableroId);
      }
      await manager.remove(miembro);
      // Un responsable debe ser miembro: se le retira de las tarjetas de este tablero.
      await manager.query(
        `DELETE FROM tarjeta_responsables
         WHERE usuario_id = $1
           AND tarjeta_id IN (
             SELECT t.id FROM tarjetas t
             INNER JOIN listas l ON l.id = t.lista_id
             WHERE l.tablero_id = $2
           )`,
        [usuarioId, tableroId],
      );
      await this.historial.registrar(
        manager,
        tableroId,
        actorId,
        `eliminó a ${miembro.usuario.nombre} del tablero`,
      );
      return { eliminado: true, usuarioId };
    });
  }

  /** Serializa las operaciones sobre miembros de un mismo tablero (evita quedarse sin admins por concurrencia). */
  private bloquearTablero(manager: EntityManager, tableroId: number) {
    return manager.findOne(Tablero, {
      where: { id: tableroId },
      lock: { mode: 'pessimistic_write' },
    });
  }

  private async obtenerMiembro(manager: EntityManager, tableroId: number, usuarioId: number) {
    const miembro = await manager.findOne(MiembroTablero, {
      where: { tableroId, usuarioId },
      relations: { usuario: true },
    });
    if (!miembro) {
      throw new HttpException('El usuario no es miembro del tablero', HttpStatus.NOT_FOUND);
    }
    return miembro;
  }

  private async exigirOtroAdmin(manager: EntityManager, tableroId: number) {
    const admins = await manager.count(MiembroTablero, {
      where: { tableroId, rol: RolMiembro.ADMIN },
    });
    if (admins <= 1) {
      throw new HttpException(MENSAJE_ULTIMO_ADMIN, HttpStatus.CONFLICT);
    }
  }

  private aDto(miembro: Pick<MiembroTablero, 'usuarioId' | 'rol'> & { usuario: Usuario }) {
    return {
      usuarioId: miembro.usuarioId,
      nombre: miembro.usuario.nombre,
      email: miembro.usuario.email,
      rol: miembro.rol,
    };
  }
}
