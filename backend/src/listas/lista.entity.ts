import { Check, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Tablero } from '../tableros/tablero.entity';
import { Tarjeta } from '../tarjetas/tarjeta.entity';

export const COLOR_LISTA_PREDETERMINADO = '#FFFFFF';

@Entity('listas')
@Check('CHK_listas_color_hex', `"color" ~ '^#[0-9A-Fa-f]{6}$'`)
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

  /** Color de la lista en formato hexadecimal #RRGGBB. */
  @Column({ type: 'varchar', length: 7, default: COLOR_LISTA_PREDETERMINADO })
  color!: string;

  /** Límite WIP (RN-09). null = sin límite. */
  @Column({ type: 'int', nullable: true })
  limite!: number | null;

  @Column({ type: 'int', default: 0 })
  orden!: number;

  @Column({ default: false })
  archivada!: boolean;

  @Column({ default:false })
  purgada!:boolean;

  @Column({ name: "archivada_en", type: "timestamptz", nullable: true })
  archivadaEn!: Date | null;

  @OneToMany(() => Tarjeta, (tarjeta) => tarjeta.lista)
  tarjetas!: Tarjeta[];

  @CreateDateColumn({ name: 'creado_en' })
  creadoEn!: Date;
}
