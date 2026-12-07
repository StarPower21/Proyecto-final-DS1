import {
  BeforeRemove,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Tablero } from '../tableros/tablero.entity';
import { Usuario } from '../usuarios/usuario.entity';

/** Registro de auditoría de solo-inserción (RF-10). */
@Entity('historial_eventos')
export class HistorialEvento {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Tablero, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tablero_id' })
  tablero!: Tablero;

  @Column({ name: 'tablero_id' })
  tableroId!: number;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'actor_id' })
  actor!: Usuario;

  @Column({ name: 'actor_id' })
  actorId!: number;

  @Column({ type: 'text' })
  texto!: string;

  @CreateDateColumn({ name: 'creado_en' })
  creadoEn!: Date;

  @BeforeUpdate()
  bloquearActualizacion() {
    throw new Error('El historial es de solo lectura: no se puede editar');
  }

  @BeforeRemove()
  bloquearEliminacion() {
    throw new Error('El historial es de solo lectura: no se puede eliminar');
  }
}
