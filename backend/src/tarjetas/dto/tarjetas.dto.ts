import { ArrayMaxSize, IsArray, IsBoolean, IsInt, IsISO8601, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, Min } from 'class-validator';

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
  @IsISO8601()
  fechaVencimiento?: string;
}

export class ActualizarTarjetaDto {
  @IsOptional()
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
  @IsISO8601()
  fechaVencimiento?: string | null;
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
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'El texto del elemento no puede estar vacío' })
  @MaxLength(300)
  texto?: string;

  @IsOptional()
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
