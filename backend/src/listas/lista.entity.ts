import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Tablero } from '../tableros/tablero.entity';
import { Tarjeta } from '../tarjetas/tarjeta.entity';

@Entity('listas')
export class Lista {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Tablero, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tablero_id' })
  tablero!: Tablero;

  @Column({ name: 'tablero_id' })
  tableroId!: number;

  @Column()
  nombre!: string;

  /** Límite WIP (RN-09). null = sin límite. */
  @Column({ type: 'int', nullable: true })
  limite!: number | null;

  @Column({ type: 'int', default: 0 })
  orden!: number;

  @Column({ default: false })
  archivada!: boolean;

  @OneToMany(() => Tarjeta, (tarjeta) => tarjeta.lista)
  tarjetas!: Tarjeta[];

  @CreateDateColumn({ name: 'creado_en' })
  creadoEn!: Date;
}
