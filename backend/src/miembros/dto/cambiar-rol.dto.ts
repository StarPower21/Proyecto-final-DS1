import { IsEnum } from 'class-validator';
import { RolMiembro } from '../miembro-tablero.entity';

export class CambiarRolDto {
  @IsEnum(RolMiembro, { message: 'El rol debe ser admin, miembro u observador' })
  rol!: RolMiembro;
}
