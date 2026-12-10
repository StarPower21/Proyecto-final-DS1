import type { Request } from 'express';
export interface UsuarioAutenticado { id:number; email:string; nombre:string; sesionId?:string; }
export interface JwtPayloadWorkBoard { sub:number; email:string; nombre:string; sid:string; }
export type SolicitudAutenticada=Request & {usuario?:UsuarioAutenticado};
export function obtenerJwtSecret():string { const s=process.env.JWT_SECRET;if(!s)throw new Error('JWT_SECRET no está configurado');return s; }
