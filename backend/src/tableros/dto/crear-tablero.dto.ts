import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

// El creador se toma del JWT; ya no se acepta creadorId en el cuerpo.
export class CrearTableroDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'El nombre del tablero no puede estar vacío' })
  @MaxLength(100)
  nombre!: string;
}
