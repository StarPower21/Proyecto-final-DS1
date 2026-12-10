import { CanActivate,ExecutionContext,HttpException,HttpStatus,Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import * as jwt from 'jsonwebtoken';
import { DataSource } from 'typeorm';
import { exigeCodigo } from '../common/correo-acceso';
import { ES_PUBLICO } from './publico.decorator';
import { JwtPayloadWorkBoard,obtenerJwtSecret,SolicitudAutenticada } from './auth.types';
@Injectable()
export class AuthGuard implements CanActivate {
 constructor(private readonly reflector:Reflector,private readonly db:DataSource){}
 async canActivate(contexto:ExecutionContext):Promise<boolean>{
   if(this.reflector.getAllAndOverride<boolean>(ES_PUBLICO,[contexto.getHandler(),contexto.getClass()]))return true;
   const req=contexto.switchToHttp().getRequest<SolicitudAutenticada>();const [tipo,token]=(req.headers.authorization??'').split(' ');
   if(tipo!=='Bearer'||!token)throw new HttpException('No autenticado',HttpStatus.UNAUTHORIZED);
   let p:JwtPayloadWorkBoard;
   try{p=jwt.verify(token,obtenerJwtSecret(),{algorithms:['HS256']}) as unknown as JwtPayloadWorkBoard;if(typeof p.sub!=='number'||!p.sid||! /^[0-9a-f-]{36}$/i.test(p.sid))throw Error();}catch{throw new HttpException('Token inválido o expirado',HttpStatus.UNAUTHORIZED);}
   // Una actualización atómica comprueba revocación y 30 minutos sin peticiones autenticadas.
   const rows=await this.db.query(`WITH valida AS (UPDATE public.wb_sesiones s SET actividad=now() FROM public.usuarios u WHERE s.id=$1 AND s.usuario_id=$2 AND u.id=s.usuario_id AND NOT u.acceso_deshabilitado AND (NOT $3::boolean OR s.correo_confirmado) AND NOT s.revocada AND s.vence_en>now() AND s.actividad>now()-interval '30 minutes' RETURNING u.id,u.email,u.nombre) SELECT * FROM valida`,[p.sid,p.sub,exigeCodigo()]);
   if(!rows.length)throw new HttpException('Sesión cerrada o expirada',HttpStatus.UNAUTHORIZED);
   req.usuario={...rows[0],sesionId:p.sid};return true;
 }
}
