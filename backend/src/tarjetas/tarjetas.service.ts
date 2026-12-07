import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { DataSource, EntityManager, In } from 'typeorm';
import { Tarjeta } from './tarjeta.entity';
import { ChecklistItem } from './checklist-item.entity';
import { Comentario } from './comentario.entity';
import { Lista } from '../listas/lista.entity';
import { Usuario } from '../usuarios/usuario.entity';
import { Etiqueta } from '../etiquetas/etiqueta.entity';
import { MiembroTablero } from '../miembros/miembro-tablero.entity';
import {
  ActualizarChecklistItemDto,
  ActualizarTarjetaDto,
  AsignarEtiquetasDto,
  AsignarResponsablesDto,
  CrearChecklistItemDto,
  CrearComentarioDto,
  CrearTarjetaDto,
  MoverTarjetaDto,
} from './dto/tarjetas.dto';
import { aTarjetaDto, aUsuarioPublico } from './tarjeta.mapper';
import { EDITORES, PermisosService } from '../common/permisos.service';
import { HistorialService } from '../historial/historial.service';
import { requerirTexto } from '../common/texto';
import { insertarEnPosicion } from '../common/reordenar';

@Injectable()
export class TarjetasService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly permisos: PermisosService,
    private readonly historial: HistorialService,
  ) {}

  // ───────────────────────── Lectura ─────────────────────────

  async obtenerDetalle(tarjetaId: number, usuarioId: number) {
    const tableroId = await this.permisos.tableroDeTarjeta(tarjetaId);
    await this.permisos.exigirMiembro(usuarioId, tableroId);
    const tarjeta = await this.cargarTarjeta(this.dataSource.manager, tarjetaId);
    const comentarios = await this.listarComentariosInterno(this.dataSource.manager, tarjetaId);
    return { ...aTarjetaDto(tarjeta), tableroId, comentarios };
  }

  async listarComentarios(tarjetaId: number, usuarioId: number) {
    const tableroId = await this.permisos.tableroDeTarjeta(tarjetaId);
    await this.permisos.exigirMiembro(usuarioId, tableroId);
    return this.listarComentariosInterno(this.dataSource.manager, tarjetaId);
  }

  // ───────────────────────── Tarjetas ─────────────────────────

  /** RF-05 / RF-08: admin y miembro; rechaza título vacío y listas al límite WIP. */
  async crear(listaId: number, usuarioId: number, datos: CrearTarjetaDto) {
    const titulo = requerirTexto(datos.titulo, 'El título de la tarjeta es obligatorio');
    const tableroId = await this.permisos.tableroDeLista(listaId);
    await this.permisos.exigirRol(usuarioId, tableroId, EDITORES);

    return this.dataSource.transaction(async (manager) => {
      const [lista] = await this.bloquearListas(manager, tableroId, [listaId]);
      const total = await manager.count(Tarjeta, { where: { listaId } });
      this.exigirCapacidad(lista, total);

      const tarjeta = await manager.save(
        manager.create(Tarjeta, {
          listaId,
          titulo,
          descripcion: datos.descripcion?.trim() ? datos.descripcion : null,
          fechaVencimiento: datos.fechaVencimiento ? new Date(datos.fechaVencimiento) : null,
          orden: total,
        }),
      );
      await this.historial.registrar(
        manager,
        tableroId,
        usuarioId,
        `creó la tarjeta "${titulo}" en la lista "${lista.nombre}"`,
      );
      return aTarjetaDto(await this.cargarTarjeta(manager, tarjeta.id));
    });
  }

  async actualizar(tarjetaId: number, usuarioId: number, datos: ActualizarTarjetaDto) {
    const tableroId = await this.permisos.tableroDeTarjeta(tarjetaId);
    await this.permisos.exigirRol(usuarioId, tableroId, EDITORES);

    return this.dataSource.transaction(async (manager) => {
      const tarjeta = await this.cargarTarjeta(manager, tarjetaId);
      const cambios: string[] = [];

      if (datos.titulo !== undefined) {
        const titulo = requerirTexto(datos.titulo, 'El título de la tarjeta es obligatorio');
        if (titulo !== tarjeta.titulo) {
          cambios.push(`renombró la tarjeta "${tarjeta.titulo}" a "${titulo}"`);
          tarjeta.titulo = titulo;
        }
      }
      if (datos.descripcion !== undefined) {
        const descripcion = datos.descripcion?.trim() ? datos.descripcion : null;
        if (descripcion !== tarjeta.descripcion) {
          cambios.push(`editó la descripción de la tarjeta "${tarjeta.titulo}"`);
          tarjeta.descripcion = descripcion;
        }
      }
      if (datos.fechaVencimiento !== undefined) {
        const fecha = datos.fechaVencimiento ? new Date(datos.fechaVencimiento) : null;
        if (fecha?.getTime() !== tarjeta.fechaVencimiento?.getTime()) {
          cambios.push(
            fecha
              ? `cambió la fecha de vencimiento de la tarjeta "${tarjeta.titulo}" a ${fecha.toISOString()}`
              : `quitó la fecha de vencimiento de la tarjeta "${tarjeta.titulo}"`,
          );
          tarjeta.fechaVencimiento = fecha;
        }
      }

      if (cambios.length) {
        await manager.update(Tarjeta, tarjetaId, {
          titulo: tarjeta.titulo,
          descripcion: tarjeta.descripcion,
          fechaVencimiento: tarjeta.fechaVencimiento,
        });
        for (const texto of cambios) {
          await this.historial.registrar(manager, tableroId, usuarioId, texto);
        }
      }
      return aTarjetaDto(tarjeta);
    });
  }

  /** RF-06: mover entre listas (y/o a una posición). Misma lista = reordenar. */
  async mover(tarjetaId: number, usuarioId: number, datos: MoverTarjetaDto) {
    return this.reubicar(tarjetaId, usuarioId, datos.listaDestinoId, datos.posicion);
  }

  async reordenar(tarjetaId: number, usuarioId: number, posicion: number) {
    return this.reubicar(tarjetaId, usuarioId, undefined, posicion);
  }

  private async reubicar(
    tarjetaId: number,
    usuarioId: number,
    listaDestinoId: number | undefined,
    posicion: number | undefined,
  ) {
    const tableroId = await this.permisos.tableroDeTarjeta(tarjetaId);
    await this.permisos.exigirRol(usuarioId, tableroId, EDITORES);

    return this.dataSource.transaction(async (manager) => {
      const previa = await manager.findOne(Tarjeta, { where: { id: tarjetaId } });
      if (!previa) {
        throw new HttpException('Tarjeta no encontrada', HttpStatus.NOT_FOUND);
      }
      const origenId = previa.listaId;
      const destinoId = listaDestinoId ?? origenId;
      const cambiaDeLista = destinoId !== origenId;

      // Bloqueo en orden de id para evitar interbloqueos entre movimientos simultáneos.
      const bloqueadas = await this.bloquearListas(manager, tableroId, [origenId, destinoId]);
      const destino = bloqueadas.find((lista) => lista.id === destinoId);
      const origen = bloqueadas.find((lista) => lista.id === origenId);
      if (!destino || !origen) {
        throw new HttpException('Lista no encontrada', HttpStatus.NOT_FOUND);
      }

      // Releer ya con las listas bloqueadas por si otro usuario la movió mientras tanto.
      const tarjeta = await manager.findOneOrFail(Tarjeta, { where: { id: tarjetaId } });
      if (tarjeta.listaId !== origenId) {
        throw new HttpException(
          'La tarjeta fue movida por otro usuario; recarga el tablero',
          HttpStatus.CONFLICT,
        );
      }

      const tarjetasDestino = await manager.find(Tarjeta, {
        where: { listaId: destinoId },
        order: { orden: 'ASC', id: 'ASC' },
      });
      if (cambiaDeLista) {
        // RF-08: no se puede mover a una lista que ya está en su límite WIP.
        this.exigirCapacidad(destino, tarjetasDestino.length);
      }

      const resto = tarjetasDestino.filter((item) => item.id !== tarjetaId);
      const nuevoOrden = insertarEnPosicion(resto, tarjeta, posicion);
      for (const [indice, item] of nuevoOrden.entries()) {
        const cambioLista = item.id === tarjetaId && cambiaDeLista;
        if (item.orden !== indice || cambioLista) {
          await manager.update(Tarjeta, item.id, {
            orden: indice,
            ...(cambioLista ? { listaId: destinoId } : {}),
          });
        }
      }

      if (cambiaDeLista) {
        const restoOrigen = await manager.find(Tarjeta, {
          where: { listaId: origenId },
          order: { orden: 'ASC', id: 'ASC' },
        });
        for (const [indice, item] of restoOrigen.entries()) {
          if (item.orden !== indice) {
            await manager.update(Tarjeta, item.id, { orden: indice });
          }
        }
      }

      const posicionFinal = nuevoOrden.findIndex((item) => item.id === tarjetaId) + 1;
      await this.historial.registrar(
        manager,
        tableroId,
        usuarioId,
        cambiaDeLista
          ? `movió la tarjeta "${tarjeta.titulo}" de "${origen.nombre}" a "${destino.nombre}" (posición ${posicionFinal})`
          : `reordenó la tarjeta "${tarjeta.titulo}" en la lista "${destino.nombre}" (posición ${posicionFinal})`,
      );
      return aTarjetaDto(await this.cargarTarjeta(manager, tarjetaId));
    });
  }

  // ───────────────────────── Responsables / etiquetas ─────────────────────────

  /** RF-07: los responsables deben ser miembros del tablero. Reemplaza el conjunto completo. */
  async asignarResponsables(tarjetaId: number, usuarioId: number, datos: AsignarResponsablesDto) {
    const tableroId = await this.permisos.tableroDeTarjeta(tarjetaId);
    await this.permisos.exigirRol(usuarioId, tableroId, EDITORES);
    const ids = [...new Set(datos.usuarioIds)];

    return this.dataSource.transaction(async (manager) => {
      const tarjeta = await this.cargarTarjeta(manager, tarjetaId);
      let usuarios: Usuario[] = [];
      if (ids.length) {
        const membresias = await manager.find(MiembroTablero, {
          where: { tableroId, usuarioId: In(ids) },
          relations: { usuario: true },
        });
        if (membresias.length !== ids.length) {
          throw new HttpException(
            'Todos los responsables deben ser miembros del tablero',
            HttpStatus.BAD_REQUEST,
          );
        }
        usuarios = membresias.map((membresia) => membresia.usuario);
      }
      tarjeta.responsables = usuarios;
      await manager.save(tarjeta);
      await this.historial.registrar(
        manager,
        tableroId,
        usuarioId,
        usuarios.length
          ? `asignó a ${usuarios.map((u) => u.nombre).join(', ')} a la tarjeta "${tarjeta.titulo}"`
          : `quitó todos los responsables de la tarjeta "${tarjeta.titulo}"`,
      );
      return aTarjetaDto(tarjeta);
    });
  }

  /** Reemplaza las etiquetas de la tarjeta; deben pertenecer al mismo tablero. */
  async asignarEtiquetas(tarjetaId: number, usuarioId: number, datos: AsignarEtiquetasDto) {
    const tableroId = await this.permisos.tableroDeTarjeta(tarjetaId);
    await this.permisos.exigirRol(usuarioId, tableroId, EDITORES);
    const ids = [...new Set(datos.etiquetaIds)];

    return this.dataSource.transaction(async (manager) => {
      const tarjeta = await this.cargarTarjeta(manager, tarjetaId);
      const etiquetas = ids.length
        ? await manager.find(Etiqueta, { where: { id: In(ids), tableroId } })
        : [];
      if (etiquetas.length !== ids.length) {
        throw new HttpException(
          'Todas las etiquetas deben pertenecer a este tablero',
          HttpStatus.BAD_REQUEST,
        );
      }
      tarjeta.etiquetas = etiquetas;
      await manager.save(tarjeta);
      await this.historial.registrar(
        manager,
        tableroId,
        usuarioId,
        etiquetas.length
          ? `etiquetó la tarjeta "${tarjeta.titulo}" con ${etiquetas.map((e) => e.nombre).join(', ')}`
          : `quitó todas las etiquetas de la tarjeta "${tarjeta.titulo}"`,
      );
      return aTarjetaDto(tarjeta);
    });
  }

  // ───────────────────────── Checklist ─────────────────────────

  async crearItemChecklist(tarjetaId: number, usuarioId: number, datos: CrearChecklistItemDto) {
    const texto = requerirTexto(datos.texto, 'El texto del elemento es obligatorio');
    const tableroId = await this.permisos.tableroDeTarjeta(tarjetaId);
    await this.permisos.exigirRol(usuarioId, tableroId, EDITORES);

    return this.dataSource.transaction(async (manager) => {
      const tarjeta = await this.bloquearTarjeta(manager, tarjetaId);
      const total = await manager.count(ChecklistItem, { where: { tarjetaId } });
      const item = await manager.save(manager.create(ChecklistItem, { tarjetaId, texto, orden: total }));
      await this.historial.registrar(
        manager,
        tableroId,
        usuarioId,
        `agregó "${texto}" al checklist de la tarjeta "${tarjeta.titulo}"`,
      );
      return this.aItemDto(item);
    });
  }

  async actualizarItemChecklist(
    tarjetaId: number,
    itemId: number,
    usuarioId: number,
    datos: ActualizarChecklistItemDto,
  ) {
    const tableroId = await this.permisos.tableroDeTarjeta(tarjetaId);
    await this.permisos.exigirRol(usuarioId, tableroId, EDITORES);

    return this.dataSource.transaction(async (manager) => {
      const tarjeta = await this.bloquearTarjeta(manager, tarjetaId);
      const item = await this.obtenerItem(manager, tarjetaId, itemId);
      if (datos.texto !== undefined) {
        item.texto = requerirTexto(datos.texto, 'El texto del elemento es obligatorio');
      }
      const cambioHecho = datos.hecho !== undefined && datos.hecho !== item.hecho;
      if (datos.hecho !== undefined) {
        item.hecho = datos.hecho;
      }
      await manager.save(item);
      if (cambioHecho) {
        await this.historial.registrar(
          manager,
          tableroId,
          usuarioId,
          `${item.hecho ? 'completó' : 'reabrió'} "${item.texto}" en el checklist de la tarjeta "${tarjeta.titulo}"`,
        );
      }
      return this.aItemDto(item);
    });
  }

  async eliminarItemChecklist(tarjetaId: number, itemId: number, usuarioId: number) {
    const tableroId = await this.permisos.tableroDeTarjeta(tarjetaId);
    await this.permisos.exigirRol(usuarioId, tableroId, EDITORES);

    return this.dataSource.transaction(async (manager) => {
      const tarjeta = await this.bloquearTarjeta(manager, tarjetaId);
      const item = await this.obtenerItem(manager, tarjetaId, itemId);
      await manager.remove(item);
      const restantes = await manager.find(ChecklistItem, {
        where: { tarjetaId },
        order: { orden: 'ASC', id: 'ASC' },
      });
      for (const [indice, resto] of restantes.entries()) {
        if (resto.orden !== indice) {
          await manager.update(ChecklistItem, resto.id, { orden: indice });
        }
      }
      await this.historial.registrar(
        manager,
        tableroId,
        usuarioId,
        `eliminó "${item.texto}" del checklist de la tarjeta "${tarjeta.titulo}"`,
      );
      return { eliminado: true, id: itemId };
    });
  }

  // ───────────────────────── Comentarios ─────────────────────────

  async crearComentario(tarjetaId: number, usuarioId: number, datos: CrearComentarioDto) {
    const texto = requerirTexto(datos.texto, 'El comentario no puede estar vacío');
    const tableroId = await this.permisos.tableroDeTarjeta(tarjetaId);
    await this.permisos.exigirRol(usuarioId, tableroId, EDITORES);

    return this.dataSource.transaction(async (manager) => {
      const tarjeta = await manager.findOneOrFail(Tarjeta, { where: { id: tarjetaId } });
      const comentario = await manager.save(
        manager.create(Comentario, { tarjetaId, autor: { id: usuarioId } as Usuario, texto }),
      );
      await this.historial.registrar(
        manager,
        tableroId,
        usuarioId,
        `comentó en la tarjeta "${tarjeta.titulo}"`,
      );
      const autor = await manager.findOneOrFail(Usuario, { where: { id: usuarioId } });
      return this.aComentarioDto({ ...comentario, autor });
    });
  }

  // ───────────────────────── Auxiliares ─────────────────────────

  /** RF-08 / RN: una lista en su límite rechaza nuevas tarjetas con un error claro. */
  private exigirCapacidad(lista: Lista, totalActual: number) {
    if (lista.limite !== null && totalActual >= lista.limite) {
      throw new HttpException(
        {
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          codigo: 'LIMITE_WIP_ALCANZADO',
          message: `La lista "${lista.nombre}" alcanzó su límite WIP de ${lista.limite} tarjetas`,
          listaId: lista.id,
          limite: lista.limite,
          tarjetasActuales: totalActual,
        },
        HttpStatus.CONFLICT,
      );
    }
  }

  /** Bloquea (FOR UPDATE) las listas indicadas, en orden de id, y valida que sean del tablero y estén activas. */
  private async bloquearListas(manager: EntityManager, tableroId: number, ids: number[]) {
    const unicos = [...new Set(ids)];
    const listas = await manager.find(Lista, {
      where: { id: In(unicos) },
      order: { id: 'ASC' },
      lock: { mode: 'pessimistic_write' },
    });
    if (listas.length !== unicos.length) {
      throw new HttpException('Lista no encontrada', HttpStatus.NOT_FOUND);
    }
    for (const lista of listas) {
      if (lista.tableroId !== tableroId) {
        throw new HttpException('La lista no pertenece a este tablero', HttpStatus.BAD_REQUEST);
      }
      if (lista.archivada) {
        throw new HttpException('La lista está archivada', HttpStatus.CONFLICT);
      }
    }
    return listas;
  }

  private bloquearTarjeta(manager: EntityManager, tarjetaId: number) {
    return manager.findOneOrFail(Tarjeta, {
      where: { id: tarjetaId },
      lock: { mode: 'pessimistic_write' },
    });
  }

  private async cargarTarjeta(manager: EntityManager, tarjetaId: number) {
    const tarjeta = await manager.findOne(Tarjeta, {
      where: { id: tarjetaId },
      relations: { responsables: true, etiquetas: true, checklist: true },
    });
    if (!tarjeta) {
      throw new HttpException('Tarjeta no encontrada', HttpStatus.NOT_FOUND);
    }
    return tarjeta;
  }

  private async obtenerItem(manager: EntityManager, tarjetaId: number, itemId: number) {
    const item = await manager.findOne(ChecklistItem, { where: { id: itemId, tarjetaId } });
    if (!item) {
      throw new HttpException('Elemento de checklist no encontrado', HttpStatus.NOT_FOUND);
    }
    return item;
  }

  private async listarComentariosInterno(manager: EntityManager, tarjetaId: number) {
    const comentarios = await manager.find(Comentario, {
      where: { tarjetaId },
      relations: { autor: true },
      order: { creadoEn: 'ASC', id: 'ASC' },
    });
    return comentarios.map((comentario) => this.aComentarioDto(comentario));
  }

  private aComentarioDto(comentario: Comentario) {
    return {
      id: comentario.id,
      tarjetaId: comentario.tarjetaId,
      texto: comentario.texto,
      creadoEn: comentario.creadoEn,
      autor: aUsuarioPublico(comentario.autor),
    };
  }

  private aItemDto(item: ChecklistItem) {
    return { id: item.id, tarjetaId: item.tarjetaId, texto: item.texto, hecho: item.hecho, orden: item.orden };
  }
}
