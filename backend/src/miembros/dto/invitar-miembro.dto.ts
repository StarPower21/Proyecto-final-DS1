import { IsEmail, IsEnum, MaxLength } from 'class-validator';
import { RolMiembro } from '../miembro-tablero.entity';

export class InvitarMiembroDto {
  @IsEmail()
  @MaxLength(150)
  email!: string;

  @IsEnum(RolMiembro, { message: 'El rol debe ser admin, miembro u observador' })
  rol!: RolMiembro;
}
