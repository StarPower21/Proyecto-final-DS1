import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Etiqueta } from './etiqueta.entity';
import { CrearEtiquetaDto } from './dto/crear-etiqueta.dto';
import { EDITORES, PermisosService } from '../common/permisos.service';
import { HistorialService } from '../historial/historial.service';
import { requerirTexto } from '../common/texto';

@Injectable()
export class EtiquetasService {
  constructor(
    @InjectRepository(Etiqueta) private readonly etiquetas: Repository<Etiqueta>,
    private readonly dataSource: DataSource,
    private readonly permisos: PermisosService,
    private readonly historial: HistorialService,
  ) {}

  async listar(tableroId: number, usuarioId: number) {
    await this.permisos.exigirMiembro(usuarioId, tableroId);
    const etiquetas = await this.etiquetas.find({ where: { tableroId }, order: { id: 'ASC' } });
    return etiquetas.map((etiqueta) => this.aDto(etiqueta));
  }

  /** Admin y miembro pueden crear etiquetas del tablero. */
  async crear(tableroId: number, usuarioId: number, datos: CrearEtiquetaDto) {
    const nombre = requerirTexto(datos.nombre, 'El nombre de la etiqueta es obligatorio');
    await this.permisos.exigirRol(usuarioId, tableroId, EDITORES);
    return this.dataSource.transaction(async (manager) => {
      const etiqueta = await manager.save(
        manager.create(Etiqueta, { tableroId, nombre, color: datos.color.toLowerCase() }),
      );
      await this.historial.registrar(
        manager,
        tableroId,
        usuarioId,
        `creó la etiqueta "${nombre}" (${etiqueta.color})`,
      );
      return this.aDto(etiqueta);
    });
  }

  private aDto(etiqueta: Etiqueta) {
    return { id: etiqueta.id, tableroId: etiqueta.tableroId, nombre: etiqueta.nombre, color: etiqueta.color };
  }
}
