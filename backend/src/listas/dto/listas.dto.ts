import { IsInt, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, Min } from 'class-validator';

export class CrearListaDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, { message: 'El nombre de la lista no puede estar vacío' })
  @MaxLength(100)
  nombre!: string;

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
