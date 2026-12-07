import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Tarjeta } from './tarjeta.entity';

@Entity('checklist_items')
export class ChecklistItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Tarjeta, (tarjeta) => tarjeta.checklist, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tarjeta_id' })
  tarjeta!: Tarjeta;

  @Column({ name: 'tarjeta_id' })
  tarjetaId!: number;

  @Column()
  texto!: string;

  @Column({ default: false })
  hecho!: boolean;

  @Column({ type: 'int', default: 0 })
  orden!: number;
}
