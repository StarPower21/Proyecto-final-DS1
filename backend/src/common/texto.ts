import { HttpException, HttpStatus } from '@nestjs/common';

/** Valida que un texto obligatorio no sea vacío ni solo espacios y lo devuelve sin espacios sobrantes. */
export function requerirTexto(valor: string | undefined | null, mensaje: string): string {
  const limpio = typeof valor === 'string' ? valor.trim() : '';
  if (!limpio) {
    throw new HttpException(mensaje, HttpStatus.BAD_REQUEST);
  }
  return limpio;
}

/** Código de error de PostgreSQL para violación de unicidad. */
export function esViolacionUnicidad(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    ((error as { code?: string }).code === '23505' ||
      (error as { driverError?: { code?: string } }).driverError?.code === '23505')
  );
}
