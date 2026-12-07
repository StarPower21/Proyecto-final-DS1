import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { HistorialEvento } from './historial-evento.entity';

@Injectable()
export class HistorialService {
  constructor(
    @InjectRepository(HistorialEvento) private readonly eventos: Repository<HistorialEvento>,
  ) {}

  /** Agrega una entrada (solo inserción). Usar el manager de la transacción en curso. */
  async registrar(manager: EntityManager, tableroId: number, actorId: number, texto: string) {
    await manager.insert(HistorialEvento, { tableroId, actorId, texto });
  }

  /** Más recientes primero. */
  async listarPorTablero(tableroId: number, limite = 100, desplazamiento = 0) {
    const eventos = await this.eventos.find({
      where: { tableroId },
      relations: { actor: true },
      order: { creadoEn: 'DESC', id: 'DESC' },
      take: limite,
      skip: desplazamiento,
    });
    return eventos.map((evento) => ({
      id: evento.id,
      texto: evento.texto,
      creadoEn: evento.creadoEn,
      actor: { id: evento.actor.id, nombre: evento.actor.nombre },
    }));
  }
}
