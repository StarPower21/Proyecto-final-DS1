import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Tablero } from '../tableros/tablero.entity';

@Entity('etiquetas')
export class Etiqueta {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Tablero, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tablero_id' })
  tablero!: Tablero;

  @Column({ name: 'tablero_id' })
  tableroId!: number;

  @Column()
  nombre!: string;

  /** Color en formato hexadecimal #RRGGBB. */
  @Column()
  color!: string;
}
