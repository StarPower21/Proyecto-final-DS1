import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, MaxLength } from 'class-validator';

/** Filtros opcionales al cargar un tablero (RF-09). Se aplican sobre las tarjetas. */
export class ConsultaTableroDto {
  /** Texto contenido en título o descripción. */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  responsableId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  etiquetaId?: number;

  /** 'true' = solo tarjetas con fecha de vencimiento pasada. */
  @IsOptional()
  @IsIn(['true', 'false'])
  vencidas?: string;
}

export class ListarTablerosDto {
  /** 'true' = devuelve los tableros archivados en lugar de los activos. */
  @IsOptional()
  @IsIn(['true', 'false'])
  archivados?: string;
}
