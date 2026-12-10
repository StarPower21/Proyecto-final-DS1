import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class RenombrarTableroDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'El nombre del tablero no puede estar vacío' })
  @MaxLength(100)
  nombre!: string;
}
