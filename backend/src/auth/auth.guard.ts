import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import * as jwt from 'jsonwebtoken';
import { ES_PUBLICO } from './publico.decorator';
import { JwtPayloadWorkBoard, obtenerJwtSecret, SolicitudAutenticada } from './auth.types';

/** Guard global: exige "Authorization: Bearer <jwt>" salvo en rutas marcadas con @Publico(). */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(contexto: ExecutionContext): boolean {
    const esPublico = this.reflector.getAllAndOverride<boolean>(ES_PUBLICO, [
      contexto.getHandler(),
      contexto.getClass(),
    ]);
    if (esPublico) {
      return true;
    }

    const solicitud = contexto.switchToHttp().getRequest<SolicitudAutenticada>();
    const [tipo, token] = (solicitud.headers.authorization ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) {
      throw new HttpException('No autenticado', HttpStatus.UNAUTHORIZED);
    }

    try {
      const payload = jwt.verify(token, obtenerJwtSecret()) as unknown as JwtPayloadWorkBoard;
      if (typeof payload.sub !== 'number') {
        throw new Error('Token inválido');
      }
      solicitud.usuario = { id: payload.sub, email: payload.email, nombre: payload.nombre };
      return true;
    } catch {
      throw new HttpException('Token inválido o expirado', HttpStatus.UNAUTHORIZED);
    }
  }
}
