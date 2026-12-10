import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, Min, ValidateIf } from 'class-validator';

export class CrearListaDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'El nombre de la lista no puede estar vacío' })
  @MaxLength(100)
  nombre!: string;

  /** Color opcional; si se envía debe ser #RRGGBB (no null). */
  @ValidateIf((_obj, valor) => valor !== undefined)
  @IsString()
  @Matches(/^#[0-9A-Fa-f]{6}$/, { message: 'El color debe tener el formato hexadecimal #RRGGBB' })
  color?: string;

  /** Límite WIP opcional (entero >= 1). */
  @IsOptional()
  @IsInt()
  @Min(1, { message: 'El límite WIP debe ser al menos 1' })
  limite?: number | null;
}

export class ActualizarListaDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'El nombre de la lista no puede estar vacío' })
  @MaxLength(100)
  nombre?: string;

  /** Color opcional; si se envía debe ser #RRGGBB (no null). */
  @ValidateIf((_obj, valor) => valor !== undefined)
  @IsString()
  @Matches(/^#[0-9A-Fa-f]{6}$/, { message: 'El color debe tener el formato hexadecimal #RRGGBB' })
  color?: string;

  /** Entero >= 1, o null para quitar el límite. */
  @IsOptional()
  @IsInt()
  @Min(1, { message: 'El límite WIP debe ser al menos 1' })
  limite?: number | null;
}

export class ReordenarDto {
  /** Nueva posición (base 0) dentro del contenedor. */
  @IsInt()
  @Min(0)
  posicion!: number;
}

export class CopiarListaDto {
  @IsString()
  @Matches(/\S/, { message: 'El nombre de la copia no puede estar vacío' })
  @MaxLength(100)
  nombre!: string;
}

export class MoverTodasDto {
  @IsInt()
  @Min(1)
  listaDestinoId!: number;
}

export class OrdenarTarjetasDto {
  @IsIn(['titulo', 'creacion', 'creacion_desc', 'vencimiento'])
  criterio!: 'titulo' | 'creacion' | 'creacion_desc' | 'vencimiento';
}
