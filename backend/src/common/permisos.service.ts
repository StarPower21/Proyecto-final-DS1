import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { MiembroTablero, RolMiembro } from '../miembros/miembro-tablero.entity';
import { Tablero } from '../tableros/tablero.entity';
import { Lista } from '../listas/lista.entity';
import { Tarjeta } from '../tarjetas/tarjeta.entity';

export const SOLO_ADMIN: RolMiembro[] = [RolMiembro.ADMIN];
export const EDITORES: RolMiembro[] = [RolMiembro.ADMIN, RolMiembro.MIEMBRO];

export type MembresiaConTablero = MiembroTablero & { tablero: Tablero };

interface OpcionesPermiso {
  /** Para ejecutar la comprobación dentro de una transacción. */
  manager?: EntityManager;
  /** Por defecto las operaciones de escritura se rechazan en tableros archivados. */
  permitirArchivado?: boolean;
}

/** Comprobación centralizada de roles (RF-11). Toda operación de escritura pasa por aquí. */
@Injectable()
export class PermisosService {
  constructor(
    @InjectRepository(MiembroTablero) private readonly miembros: Repository<MiembroTablero>,
    @InjectRepository(Tablero) private readonly tableros: Repository<Tablero>,
    @InjectRepository(Lista) private readonly listas: Repository<Lista>,
    @InjectRepository(Tarjeta) private readonly tarjetas: Repository<Tarjeta>,
  ) {}

  /** Cualquier miembro (incluye observador). Permitido en tableros archivados (solo lectura). */
  exigirMiembro(usuarioId: number, tableroId: number, manager?: EntityManager) {
    return this.verificar(usuarioId, tableroId, undefined, { manager, permitirArchivado: true });
  }

  /** Exige uno de los roles indicados y que el tablero esté activo. Lanza 403 / 409. */
  exigirRol(usuarioId: number, tableroId: number, roles: RolMiembro[], opciones: OpcionesPermiso = {}) {
    return this.verificar(usuarioId, tableroId, roles, opciones);
  }

  private async verificar(
    usuarioId: number,
    tableroId: number,
    roles: RolMiembro[] | undefined,
    opciones: OpcionesPermiso,
  ): Promise<MembresiaConTablero> {
    const repo = opciones.manager ? opciones.manager.getRepository(MiembroTablero) : this.miembros;
    const membresia = await repo.findOne({
      where: { usuarioId, tableroId },
      relations: { tablero: true },
    });
    if (!membresia) {
      const repoTableros = opciones.manager ? opciones.manager.getRepository(Tablero) : this.tableros;
      const existe = await repoTableros.exists({ where: { id: tableroId } });
      if (!existe) {
        throw new HttpException('Tablero no encontrado', HttpStatus.NOT_FOUND);
      }
      throw new HttpException('No perteneces a este tablero', HttpStatus.FORBIDDEN);
    }
    if (roles && !roles.includes(membresia.rol)) {
      throw new HttpException('No tienes permisos para realizar esta acción', HttpStatus.FORBIDDEN);
    }
    if (roles && !opciones.permitirArchivado && membresia.tablero.archivado) {
      throw new HttpException('El tablero está archivado y es de solo lectura', HttpStatus.CONFLICT);
    }
    return membresia as MembresiaConTablero;
  }

  /** Resuelve a qué tablero pertenece una lista (404 si no existe). */
  async tableroDeLista(listaId: number, manager?: EntityManager): Promise<number> {
    const repo = manager ? manager.getRepository(Lista) : this.listas;
    const lista = await repo.findOne({ where: { id: listaId }, select: { id: true, tableroId: true } });
    if (!lista) {
      throw new HttpException('Lista no encontrada', HttpStatus.NOT_FOUND);
    }
    return lista.tableroId;
  }

  /** Resuelve a qué tablero pertenece una tarjeta (404 si no existe). */
  async tableroDeTarjeta(tarjetaId: number, manager?: EntityManager): Promise<number> {
    const repo = manager ? manager.getRepository(Tarjeta) : this.tarjetas;
    const tarjeta = await repo.findOne({ where: { id: tarjetaId }, relations: { lista: true } });
    if (!tarjeta) {
      throw new HttpException('Tarjeta no encontrada', HttpStatus.NOT_FOUND);
    }
    return tarjeta.lista.tableroId;
  }
}
