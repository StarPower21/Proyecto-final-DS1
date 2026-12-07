import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class CrearEtiquetaDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'El nombre de la etiqueta no puede estar vacío' })
  @MaxLength(50)
  nombre!: string;

  @IsString()
  @Matches(/^#[0-9a-fA-F]{6}$/, { message: 'El color debe tener formato hexadecimal #RRGGBB' })
  color!: string;
}
