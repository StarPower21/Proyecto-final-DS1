import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Usuario } from '../usuarios/usuario.entity';
import { Tablero } from '../tableros/tablero.entity';

export enum RolMiembro {
  ADMIN = 'admin',
  MIEMBRO = 'miembro',
  OBSERVADOR = 'observador',
}

@Entity('miembros_tablero')
@Unique(['usuarioId', 'tableroId'])
export class MiembroTablero {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usuario_id' })
  usuario!: Usuario;

  @Column({ name: 'usuario_id' })
  usuarioId!: number;

  @ManyToOne(() => Tablero, (tablero) => tablero.miembros, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tablero_id' })
  tablero!: Tablero;

  @Column({ name: 'tablero_id' })
  tableroId!: number;

  @Column({ type: 'enum', enum: RolMiembro, enumName: 'rol_miembro', default: RolMiembro.MIEMBRO })
  rol!: RolMiembro;
}
