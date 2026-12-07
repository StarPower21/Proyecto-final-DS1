import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { Tablero } from './tablero.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { MiembroTablero, RolMiembro } from '../miembros/miembro-tablero.entity';
import { Lista } from '../listas/lista.entity';
import { Tarjeta } from '../tarjetas/tarjeta.entity';
import { Comentario } from '../tarjetas/comentario.entity';
import { Etiqueta } from '../etiquetas/etiqueta.entity';
import { aTarjetaDto, aUsuarioPublico } from '../tarjetas/tarjeta.mapper';
import { CrearTableroDto } from './dto/crear-tablero.dto';
import { RenombrarTableroDto } from './dto/renombrar-tablero.dto';
import { ConsultaTableroDto } from './dto/consulta-tablero.dto';
import { PermisosService, SOLO_ADMIN } from '../common/permisos.service';
import { HistorialService } from '../historial/historial.service';
import { requerirTexto } from '../common/texto';

@Injectable()
export class TablerosService {
  constructor(
    @InjectRepository(Tablero) private readonly tableros: Repository<Tablero>,
    @InjectRepository(MiembroTablero) private readonly miembros: Repository<MiembroTablero>,
    @InjectRepository(Lista) private readonly listas: Repository<Lista>,
    @InjectRepository(Tarjeta) private readonly tarjetas: Repository<Tarjeta>,
    @InjectRepository(Comentario) private readonly comentarios: Repository<Comentario>,
    @InjectRepository(Etiqueta) private readonly etiquetas: Repository<Etiqueta>,
    private readonly dataSource: DataSource,
    private readonly permisos: PermisosService,
    private readonly historial: HistorialService,
  ) {}

  /** Tableros donde el usuario es miembro. Por defecto solo los activos (RN: archivados se conservan pero no se listan). */
  async listarPorUsuario(usuarioId: number, archivados = false) {
    const membresias = await this.miembros.find({
      where: { usuarioId, tablero: { archivado: archivados } },
      relations: { tablero: true },
      order: { tablero: { nombre: 'ASC' } },
    });
    return membresias.map((membresia) => ({
      id: membresia.tablero.id,
      nombre: membresia.tablero.nombre,
      archivado: membresia.tablero.archivado,
      rol: membresia.rol,
      creadoEn: membresia.tablero.creadoEn,
    }));
  }

  crear(usuarioId: number, datos: CrearTableroDto) {
    const nombre = requerirTexto(datos.nombre, 'El nombre del tablero es obligatorio');
    return this.dataSource.transaction(async (manager) => {
      const creador = await manager.findOne(Usuario, { where: { id: usuarioId } });
      if (!creador) {
        throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
      }
      const tablero = await manager.save(manager.create(Tablero, { nombre, creador }));
      // RN: el creador queda como administrador.
      await manager.save(
        manager.create(MiembroTablero, { usuario: creador, tablero, rol: RolMiembro.ADMIN }),
      );
      await this.historial.registrar(manager, tablero.id, usuarioId, `creó el tablero "${nombre}"`);
      return { id: tablero.id, nombre: tablero.nombre, archivado: false, rol: RolMiembro.ADMIN };
    });
  }

  async renombrar(tableroId: number, usuarioId: number, datos: RenombrarTableroDto) {
    const nombre = requerirTexto(datos.nombre, 'El nombre del tablero es obligatorio');
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN);
    return this.dataSource.transaction(async (manager) => {
      const tablero = await manager.findOneOrFail(Tablero, { where: { id: tableroId } });
      const anterior = tablero.nombre;
      tablero.nombre = nombre;
      await manager.save(tablero);
      await this.historial.registrar(
        manager,
        tableroId,
        usuarioId,
        `renombró el tablero de "${anterior}" a "${nombre}"`,
      );
      return { id: tablero.id, nombre: tablero.nombre, archivado: tablero.archivado };
    });
  }

  async archivar(tableroId: number, usuarioId: number) {
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN);
    return this.cambiarArchivado(tableroId, usuarioId, true);
  }

  async restaurar(tableroId: number, usuarioId: number) {
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN, { permitirArchivado: true });
    return this.cambiarArchivado(tableroId, usuarioId, false);
  }

  private cambiarArchivado(tableroId: number, usuarioId: number, archivado: boolean) {
    return this.dataSource.transaction(async (manager) => {
      const tablero = await manager.findOneOrFail(Tablero, { where: { id: tableroId } });
      tablero.archivado = archivado;
      await manager.save(tablero);
      await this.historial.registrar(
        manager,
        tableroId,
        usuarioId,
        `${archivado ? 'archivó' : 'restauró'} el tablero "${tablero.nombre}"`,
      );
      return { id: tablero.id, nombre: tablero.nombre, archivado: tablero.archivado };
    });
  }

  /**
   * Grafo completo del tablero: miembros, etiquetas, listas (activas, ordenadas) y tarjetas
   * con responsables, etiquetas y checklist. Acepta filtros opcionales sobre las tarjetas.
   */
  async obtenerDetalle(tableroId: number, usuarioId: number, filtros: ConsultaTableroDto = {}) {
    const membresia = await this.permisos.exigirMiembro(usuarioId, tableroId);
    const tablero = membresia.tablero;

    const [miembros, etiquetas, listas] = await Promise.all([
      this.miembros.find({
        where: { tableroId },
        relations: { usuario: true },
        order: { id: 'ASC' },
      }),
      this.etiquetas.find({ where: { tableroId }, order: { id: 'ASC' } }),
      this.listas.find({
        where: { tableroId, archivada: false },
        order: { orden: 'ASC', id: 'ASC' },
      }),
    ]);

    const listaIds = listas.map((lista) => lista.id);
    const tarjetas = listaIds.length
      ? await this.tarjetas.find({
          where: { listaId: In(listaIds) },
          relations: { responsables: true, etiquetas: true, checklist: true },
          order: { orden: 'ASC', id: 'ASC' },
        })
      : [];

    const conteoComentarios = new Map<number, number>();
    if (tarjetas.length) {
      const filas = await this.comentarios
        .createQueryBuilder('comentario')
        .select('comentario.tarjetaId', 'tarjetaId')
        .addSelect('COUNT(*)', 'total')
        .where('comentario.tarjetaId IN (:...ids)', { ids: tarjetas.map((t) => t.id) })
        .groupBy('comentario.tarjetaId')
        .getRawMany<{ tarjetaId: number; total: string }>();
      for (const fila of filas) {
        conteoComentarios.set(Number(fila.tarjetaId), Number(fila.total));
      }
    }

    const tarjetasFiltradas = this.filtrarTarjetas(tarjetas, filtros);

    return {
      id: tablero.id,
      nombre: tablero.nombre,
      archivado: tablero.archivado,
      creadoEn: tablero.creadoEn,
      miRol: membresia.rol,
      miembros: miembros.map((miembro) => ({
        usuarioId: miembro.usuario.id,
        nombre: miembro.usuario.nombre,
        email: miembro.usuario.email,
        rol: miembro.rol,
      })),
      etiquetas: etiquetas.map((etiqueta) => ({
        id: etiqueta.id,
        nombre: etiqueta.nombre,
        color: etiqueta.color,
      })),
      listas: listas.map((lista) => {
        const deLaLista = tarjetas.filter((tarjeta) => tarjeta.listaId === lista.id);
        return {
          id: lista.id,
          nombre: lista.nombre,
          limite: lista.limite,
          orden: lista.orden,
          // El total ignora los filtros para que el cliente pueda mostrar WIP real.
          totalTarjetas: deLaLista.length,
          tarjetas: tarjetasFiltradas
            .filter((tarjeta) => tarjeta.listaId === lista.id)
            .map((tarjeta) => aTarjetaDto(tarjeta, conteoComentarios.get(tarjeta.id) ?? 0)),
        };
      }),
      responsablesDisponibles: miembros.map((miembro) => aUsuarioPublico(miembro.usuario)),
    };
  }

  private filtrarTarjetas(tarjetas: Tarjeta[], filtros: ConsultaTableroDto) {
    const texto = filtros.q?.trim().toLowerCase();
    const ahora = Date.now();
    return tarjetas.filter((tarjeta) => {
      if (texto) {
        const contenido = `${tarjeta.titulo} ${tarjeta.descripcion ?? ''}`.toLowerCase();
        if (!contenido.includes(texto)) return false;
      }
      if (
        filtros.responsableId !== undefined &&
        !tarjeta.responsables.some((usuario) => usuario.id === filtros.responsableId)
      ) {
        return false;
      }
      if (
        filtros.etiquetaId !== undefined &&
        !tarjeta.etiquetas.some((etiqueta) => etiqueta.id === filtros.etiquetaId)
      ) {
        return false;
      }
      if (filtros.vencidas === 'true') {
        if (!tarjeta.fechaVencimiento || tarjeta.fechaVencimiento.getTime() >= ahora) return false;
      }
      return true;
    });
  }
}
