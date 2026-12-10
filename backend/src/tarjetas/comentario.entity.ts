import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Tarjeta } from './tarjeta.entity';
import { Usuario } from '../usuarios/usuario.entity';

@Entity('comentarios')
export class Comentario {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Tarjeta, (tarjeta) => tarjeta.comentarios, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tarjeta_id' })
  tarjeta!: Tarjeta;

  @Column({ name: 'tarjeta_id' })
  tarjetaId!: number;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'autor_id' })
  autor!: Usuario;

  @Column({ type: 'text' })
  texto!: string;

  @CreateDateColumn({ name: 'creado_en' })
  creadoEn!: Date;
}
