import type { Request } from 'express';

export interface UsuarioAutenticado {
  id: number;
  email: string;
  nombre: string;
}

export interface JwtPayloadWorkBoard {
  sub: number;
  email: string;
  nombre: string;
}

export type SolicitudAutenticada = Request & { usuario?: UsuarioAutenticado };

export function obtenerJwtSecret(): string {
  const secreto = process.env.JWT_SECRET;
  if (!secreto) {
    throw new Error('JWT_SECRET no está configurado. Defínelo en el archivo .env');
  }
  return secreto;
}
