import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Lista } from './lista.entity';
import { Tablero } from '../tableros/tablero.entity';
import { Tarjeta } from '../tarjetas/tarjeta.entity';
import { ActualizarListaDto, CrearListaDto, ReordenarDto } from './dto/listas.dto';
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

  async listar(tableroId: number, usuarioId: number) {
    await this.permisos.exigirMiembro(usuarioId, tableroId);
    const listas = await this.listas.find({
      where: { tableroId, archivada: false },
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
      const lista = await this.obtenerListaBloqueada(manager, tableroId, listaId);
      const cambios: string[] = [];

      if (datos.nombre !== undefined) {
        const nombre = requerirTexto(datos.nombre, 'El nombre de la lista es obligatorio');
        if (nombre !== lista.nombre) {
          cambios.push(`renombró la lista "${lista.nombre}" a "${nombre}"`);
          lista.nombre = nombre;
        }
      }

      if (datos.limite !== undefined && datos.limite !== lista.limite) {
        if (datos.limite !== null) {
          // RN-09: el límite no puede ser menor que la cantidad actual de tarjetas.
          const actuales = await manager.count(Tarjeta, { where: { listaId } });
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
      const lista = await this.obtenerListaBloqueada(manager, tableroId, listaId);
      lista.archivada = true;
      await manager.save(lista);
      await this.historial.registrar(manager, tableroId, usuarioId, `archivó la lista "${lista.nombre}"`);
      return this.aDto(lista);
    });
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
      limite: lista.limite,
      orden: lista.orden,
      archivada: lista.archivada,
    };
  }
}
