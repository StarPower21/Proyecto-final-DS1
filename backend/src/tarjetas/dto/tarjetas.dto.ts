import { ArrayMaxSize, ArrayMinSize, IsArray, IsBoolean, IsInt, IsISO8601, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, Min, Max, ValidateIf } from 'class-validator';

export class CrearTarjetaDto {
  @IsString()
  @IsNotEmpty({ message: 'El título de la tarjeta es obligatorio' })
  @Matches(/\S/, { message: 'El título de la tarjeta es obligatorio' })
  @MaxLength(200)
  titulo!: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descripcion?: string;

  /** Fecha/hora ISO 8601. "Vencida" es solo una presentación del cliente. */
  @IsOptional()
  @IsISO8601({ strict: true })
  fechaVencimiento?: string;
}

export class ActualizarTarjetaDto {
  @IsOptional()
  @IsBoolean()
  cumplidaManual?: boolean | null;

  @ValidateIf((_obj, valor) => valor !== undefined)
  @IsString()
  @IsNotEmpty({ message: 'El título de la tarjeta es obligatorio' })
  @Matches(/\S/, { message: 'El título de la tarjeta es obligatorio' })
  @MaxLength(200)
  titulo?: string;

  /** null = borrar la descripción. */
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descripcion?: string | null;

  /** null = quitar la fecha de vencimiento. */
  @IsOptional()
  @IsISO8601({ strict: true })
  fechaVencimiento?: string | null;

  @IsOptional()
  @IsISO8601({ strict: true })
  fechaInicio?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10080)
  recordatorioMinutos?: number | null;
}

export class MoverTarjetaDto {
  @IsInt()
  listaDestinoId!: number;

  /** Posición (base 0) en la lista destino; si se omite va al final. */
  @IsOptional()
  @IsInt()
  @Min(0)
  posicion?: number;
}

export class AsignarResponsablesDto {
  @IsArray()
  @ArrayMaxSize(50)
  @IsInt({ each: true })
  usuarioIds!: number[];
}

export class AsignarEtiquetasDto {
  @IsArray()
  @ArrayMaxSize(50)
  @IsInt({ each: true })
  etiquetaIds!: number[];
}

export class CrearChecklistItemDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'El texto del elemento no puede estar vacío' })
  @MaxLength(300)
  texto!: string;
}

export class ActualizarChecklistItemDto {
  @ValidateIf((_obj, valor) => valor !== undefined)
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'El texto del elemento no puede estar vacío' })
  @MaxLength(300)
  texto?: string;

  @ValidateIf((_obj, valor) => valor !== undefined)
  @IsBoolean()
  hecho?: boolean;
}

export class CrearComentarioDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'El comentario no puede estar vacío' })
  @MaxLength(2000)
  texto!: string;
}

/** Inserción atómica de hasta 50 subtareas. */
export class CrearLoteChecklistDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @Matches(/\S/, { each: true })
  @MaxLength(300, { each: true })
  textos!: string[];
}

export class CopiarTarjetaDto {
  @IsInt()
  @Min(1)
  listaDestinoId!: number;

  @IsString()
  @Matches(/\S/)
  @MaxLength(200)
  titulo!: string;
}
