import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { COLOR_LISTA_PREDETERMINADO, Lista } from './lista.entity';
import { Tablero } from '../tableros/tablero.entity';
import { Tarjeta } from '../tarjetas/tarjeta.entity';
import { ChecklistItem } from '../tarjetas/checklist-item.entity';
import { ActualizarListaDto, CopiarListaDto, CrearListaDto, MoverTodasDto, OrdenarTarjetasDto, ReordenarDto } from './dto/listas.dto';
import { PermisosService, SOLO_ADMIN } from '../common/permisos.service';
import { HistorialService } from '../historial/historial.service';
import { requerirTexto } from '../common/texto';
import { insertarEnPosicion } from '../common/reordenar';

@Injectable()
export class ListasService {
  constructor(
    @InjectRepository(Lista) private readonly listas: Repository<Lista>,
    private readonly dataSource: DataSource,
    private readonly permisos: PermisosService,
    private readonly historial: HistorialService,
  ) {}

  async listar(tableroId: number, usuarioId: number, archivadas = false) {
    await this.permisos.exigirMiembro(usuarioId, tableroId);
    const listas = await this.listas.find({
      where: { tableroId, archivada: archivadas, purgada:false },
      order: { orden: 'ASC', id: 'ASC' },
    });
    return listas.map((lista) => this.aDto(lista));
  }

  // RF-04: solo el admin puede crear, renombrar, reordenar y archivar listas.
  async crear(tableroId: number, usuarioId: number, datos: CrearListaDto) {
    const nombre = requerirTexto(datos.nombre, 'El nombre de la lista es obligatorio');
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN);
    return this.dataSource.transaction(async (manager) => {
      await this.bloquearTablero(manager, tableroId);
      const { max } = (await manager
        .createQueryBuilder(Lista, 'lista')
        .select('COALESCE(MAX(lista.orden), -1)', 'max')
        .where('lista.tableroId = :tableroId', { tableroId })
        .getRawOne<{ max: string }>()) ?? { max: '-1' };
      const lista = await manager.save(
        manager.create(Lista, {
          tableroId,
          nombre,
          color: (datos.color ?? COLOR_LISTA_PREDETERMINADO).toUpperCase(),
          limite: datos.limite ?? null,
          orden: Number(max) + 1,
        }),
      );
      await this.historial.registrar(manager, tableroId, usuarioId, `creó la lista "${nombre}"`);
      return this.aDto(lista);
    });
  }

  async actualizar(tableroId: number, listaId: number, usuarioId: number, datos: ActualizarListaDto) {
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN);
    return this.dataSource.transaction(async (manager) => {
      await this.exigirTableroActivo(manager,tableroId);
      await this.permisos.exigirRol(usuarioId,tableroId,SOLO_ADMIN,{manager});
      const lista = await this.obtenerListaBloqueada(manager, tableroId, listaId);
      const cambios: string[] = [];

      if (datos.nombre !== undefined) {
        const nombre = requerirTexto(datos.nombre, 'El nombre de la lista es obligatorio');
        if (nombre !== lista.nombre) {
          cambios.push(`renombró la lista "${lista.nombre}" a "${nombre}"`);
          lista.nombre = nombre;
        }
      }

      if (datos.color !== undefined) {
        const color = datos.color.toUpperCase();
        if (color !== lista.color) {
          cambios.push(`cambió el color de la lista "${lista.nombre}" de ${lista.color} a ${color}`);
          lista.color = color;
        }
      }

      if (datos.limite !== undefined && datos.limite !== lista.limite) {
        if (datos.limite !== null) {
          // RN-09: el límite no puede ser menor que la cantidad actual de tarjetas.
          const actuales = await manager.count(Tarjeta, { where: { listaId, archivada:false } });
          if (datos.limite < actuales) {
            throw new HttpException(
              `El límite WIP (${datos.limite}) no puede ser menor que las tarjetas actuales de la lista (${actuales})`,
              HttpStatus.CONFLICT,
            );
          }
        }
        cambios.push(
          datos.limite === null
            ? `quitó el límite WIP de la lista "${lista.nombre}"`
            : `cambió el límite WIP de la lista "${lista.nombre}" a ${datos.limite}`,
        );
        lista.limite = datos.limite;
      }

      if (cambios.length) {
        await manager.save(lista);
        for (const texto of cambios) {
          await this.historial.registrar(manager, tableroId, usuarioId, texto);
        }
      }
      return this.aDto(lista);
    });
  }

  async reordenar(tableroId: number, listaId: number, usuarioId: number, datos: ReordenarDto) {
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN);
    return this.dataSource.transaction(async (manager) => {
      await this.bloquearTablero(manager, tableroId);
      const activas = await manager.find(Lista, {
        where: { tableroId, archivada: false },
        order: { orden: 'ASC', id: 'ASC' },
      });
      const objetivo = activas.find((lista) => lista.id === listaId);
      if (!objetivo) {
        throw new HttpException('Lista no encontrada', HttpStatus.NOT_FOUND);
      }
      const resto = activas.filter((lista) => lista.id !== listaId);
      const nuevoOrden = insertarEnPosicion(resto, objetivo, datos.posicion);
      for (const [indice, lista] of nuevoOrden.entries()) {
        if (lista.orden !== indice) {
          await manager.update(Lista, lista.id, { orden: indice });
          lista.orden = indice;
        }
      }
      await this.historial.registrar(
        manager,
        tableroId,
        usuarioId,
        `reordenó la lista "${objetivo.nombre}" a la posición ${nuevoOrden.indexOf(objetivo) + 1}`,
      );
      return nuevoOrden.map((lista) => this.aDto(lista));
    });
  }

  async archivar(tableroId: number, listaId: number, usuarioId: number) {
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN);
    return this.dataSource.transaction(async (manager) => {
      await this.exigirTableroActivo(manager,tableroId);
      await this.permisos.exigirRol(usuarioId,tableroId,SOLO_ADMIN,{manager});
      const lista = await this.obtenerListaBloqueada(manager, tableroId, listaId);
      lista.archivada = true;
      await manager.save(lista);
      await manager.query('UPDATE public.tableros SET lista_final_id=NULL WHERE id=$1 AND lista_final_id=$2',[tableroId,listaId]);
      await this.historial.registrar(manager, tableroId, usuarioId, `archivó la lista "${lista.nombre}"`);
      return this.aDto(lista);
    });
  }

  /** Copia en el mismo tablero: conserva datos y relaciones de trabajo, no conversaciones ni historial. */
  async copiar(tableroId: number, listaId: number, usuarioId: number, datos: CopiarListaDto) {
    const nombre = requerirTexto(datos.nombre, 'El nombre de la copia es obligatorio');
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN);
    return this.dataSource.transaction(async manager => {
      await this.exigirTableroActivo(manager, tableroId);
      const origen = await this.obtenerListaBloqueada(manager, tableroId, listaId);
      const tarjetas = await manager.find(Tarjeta, {
        where: { listaId, archivada:false }, relations: { responsables: true, etiquetas: true, checklist: true },
        order: { orden: 'ASC', id: 'ASC' },
      });
      if (origen.limite !== null && tarjetas.length > origen.limite) {
        throw new HttpException('La lista original supera su límite WIP', HttpStatus.CONFLICT);
      }
      const ultima = await manager.findOne(Lista, { where: { tableroId }, order: { orden: 'DESC', id: 'DESC' } });
      const copia = await manager.save(manager.create(Lista, {
        tableroId, nombre, limite: origen.limite, color: origen.color, orden: (ultima?.orden ?? -1) + 1,
      }));
      for (const [orden, t] of tarjetas.entries()) {
        const nueva = await manager.save(manager.create(Tarjeta, {
          listaId: copia.id, titulo: t.titulo, descripcion: t.descripcion,
          fechaVencimiento: t.fechaVencimiento, fechaInicio: t.fechaInicio, vencimientoConHora: t.vencimientoConHora, recordatorioMinutos: t.recordatorioMinutos, orden, responsables: t.responsables, etiquetas: t.etiquetas,
        }));
        const items = [...t.checklist].sort((a, b) => a.orden - b.orden || a.id - b.id);
        for (const [i, item] of items.entries()) {
          await manager.save(manager.create(ChecklistItem, {
            tarjetaId: nueva.id, texto: item.texto, hecho: item.hecho, orden: i,
          }));
        }
      }
      await this.historial.registrar(manager, tableroId, usuarioId, `copió la lista "${origen.nombre}" como "${nombre}" (${tarjetas.length} tarjetas)`);
      return this.aDto(copia);
    });
  }

  /** Movimiento atómico dentro del tablero. No admite traslados parciales por WIP. */
  async moverTodas(tableroId: number, listaId: number, usuarioId: number, datos: MoverTodasDto) {
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN);
    if (listaId === datos.listaDestinoId) throw new HttpException('El destino debe ser otra lista', HttpStatus.BAD_REQUEST);
    return this.dataSource.transaction(async manager => {
      await this.exigirTableroActivo(manager, tableroId);
      const bloqueadas = await manager.find(Lista, {
        where: { id: In([listaId, datos.listaDestinoId]), tableroId, archivada: false },
        order: { id: 'ASC' }, lock: { mode: 'pessimistic_write' },
      });
      const origen = bloqueadas.find(l => l.id === listaId);
      const destino = bloqueadas.find(l => l.id === datos.listaDestinoId);
      if (!origen || !destino) throw new HttpException('Lista no encontrada en este tablero', HttpStatus.NOT_FOUND);
      const leer = (id: number) => manager.find(Tarjeta, { where: { listaId: id, archivada:false }, order: { orden: 'ASC', id: 'ASC' } });
      const previas = await leer(destino.id);
      const movidas = await leer(origen.id);
      if (destino.limite !== null && previas.length + movidas.length > destino.limite) {
        throw new HttpException('El movimiento de todas las tarjetas supera el límite WIP del destino', HttpStatus.CONFLICT);
      }
      for (const [orden, t] of [...previas, ...movidas].entries()) {
        if (t.listaId !== destino.id || t.orden !== orden) await manager.update(Tarjeta, t.id, { listaId: destino.id, orden });
      }
      if (movidas.length) await this.historial.registrar(manager, tableroId, usuarioId, `movió ${movidas.length} tarjetas de "${origen.nombre}" a "${destino.nombre}"`);
      return { movidas: movidas.length, listaDestinoId: destino.id };
    });
  }

  async ordenarTarjetas(tableroId: number, listaId: number, usuarioId: number, datos: OrdenarTarjetasDto) {
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN);
    return this.dataSource.transaction(async manager => {
      await this.exigirTableroActivo(manager, tableroId);
      const lista = await this.obtenerListaBloqueada(manager, tableroId, listaId);
      const tarjetas = await manager.find(Tarjeta, { where: { listaId, archivada:false }, order: { orden: 'ASC', id: 'ASC' } });
      const fecha = (t: Tarjeta) => t.fechaVencimiento ? new Date(t.fechaVencimiento).getTime() : Infinity;
      // Fecha real de creación; el ID desempata.
      tarjetas.sort((a, b) => {
        if (datos.criterio === 'titulo') return a.titulo.localeCompare(b.titulo, 'es', { sensitivity: 'base' }) || a.id - b.id;
        if (datos.criterio === 'vencimiento') return (fecha(a) - fecha(b)) || a.id - b.id;
        const porFecha = new Date(a.creadoEn).getTime() - new Date(b.creadoEn).getTime() || a.id - b.id;
        return datos.criterio === 'creacion_desc' ? -porFecha : porFecha;
      });
      for (const [orden, t] of tarjetas.entries()) if (orden !== t.orden) await manager.update(Tarjeta, t.id, { orden });
      await this.historial.registrar(manager, tableroId, usuarioId, `ordenó las tarjetas de "${lista.nombre}" por ${datos.criterio}`);
      return { ordenadas: tarjetas.length };
    });
  }

  async restaurar(tableroId: number, listaId: number, usuarioId: number) {
    await this.permisos.exigirRol(usuarioId, tableroId, SOLO_ADMIN);
    return this.dataSource.transaction(async manager => {
      await this.exigirTableroActivo(manager, tableroId);
      const lista = await manager.findOne(Lista, { where: { id: listaId, tableroId, archivada: true, purgada:false }, lock: { mode: 'pessimistic_write' } });
      if (!lista) throw new HttpException('Lista archivada no encontrada', HttpStatus.NOT_FOUND);
      const ultima = await manager.findOne(Lista, { where: { tableroId, archivada: false }, order: { orden: 'DESC', id: 'DESC' } });
      lista.archivada = false;
      lista.orden = (ultima?.orden ?? -1) + 1;
      await manager.save(lista);
      await this.historial.registrar(manager, tableroId, usuarioId, `restauró la lista "${lista.nombre}"`);
      return this.aDto(lista);
    });
  }

  private async exigirTableroActivo(manager: EntityManager, tableroId: number) {
    const tablero = await this.bloquearTablero(manager, tableroId);
    if (!tablero || tablero.archivado) throw new HttpException('El tablero no está activo', HttpStatus.CONFLICT);
  }

  private bloquearTablero(manager: EntityManager, tableroId: number) {
    return manager.findOne(Tablero, { where: { id: tableroId }, lock: { mode: 'pessimistic_write' } });
  }

  private async obtenerListaBloqueada(manager: EntityManager, tableroId: number, listaId: number) {
    const lista = await manager.findOne(Lista, {
      where: { id: listaId, tableroId, archivada: false },
      lock: { mode: 'pessimistic_write' },
    });
    if (!lista) {
      throw new HttpException('Lista no encontrada', HttpStatus.NOT_FOUND);
    }
    return lista;
  }

  private aDto(lista: Lista) {
    return {
      id: lista.id,
      tableroId: lista.tableroId,
      nombre: lista.nombre,
      color: lista.color,
      limite: lista.limite,
      orden: lista.orden,
      archivada: lista.archivada,
      archivadaEn: lista.archivadaEn ?? null,
      purgaDesde: process.env.ARCHIVE_AUTO_PURGE === "true" && lista.archivadaEn ? new Date(new Date(lista.archivadaEn).getTime() + 30 * 86400000) : null,
    };
  }
}
