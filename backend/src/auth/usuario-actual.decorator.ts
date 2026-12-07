import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { SolicitudAutenticada, UsuarioAutenticado } from './auth.types';

/** Inyecta el usuario autenticado (extraído del JWT) en el handler. */
export const UsuarioActual = createParamDecorator(
  (_datos: unknown, contexto: ExecutionContext): UsuarioAutenticado => {
    const solicitud = contexto.switchToHttp().getRequest<SolicitudAutenticada>();
    return solicitud.usuario as UsuarioAutenticado;
  },
);
