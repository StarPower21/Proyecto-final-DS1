import { HttpException,HttpStatus,Logger } from '@nestjs/common';
import { createHash,createHmac,randomBytes,randomUUID } from 'node:crypto';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { validarContrasena } from '../common/contrasena-a8';
import { correoPermitido } from '../common/correo-acceso';
import { enlaceCuenta,enviarCorreoCuenta,servicioCorreoActivo } from '../common/correo-cuenta-a8';
import { obtenerJwtSecret } from './auth.types';
const tokenNuevo=()=>randomBytes(32).toString('hex');
const huella=(token:string)=>createHash('sha256').update(token).digest('hex');
const invalido=()=>new HttpException('Enlace inválido, usado o vencido',HttpStatus.BAD_REQUEST);
export class CuentasA8 {
 private readonly logger=new Logger('CuentasA8');
 constructor(private readonly db:DataSource){}
 async solicitarRecuperacion(correo:string){
  const email=correo.trim().toLowerCase();
  if(!servicioCorreoActivo())throw new HttpException('Recuperación por correo aún no disponible',HttpStatus.SERVICE_UNAVAILABLE);
  const token=tokenNuevo();const enlace=enlaceCuenta('recuperar',token);
  const clave=createHmac('sha256',obtenerJwtSecret()).update('wb-reset-rate:'+email).digest('hex');
  const destinatario=await this.db.transaction(async m=>{
   // Serializa el límite global y por dirección incluso para cuentas inexistentes.
   await m.query('SELECT pg_advisory_xact_lock(82731005)');
   await m.query("DELETE FROM public.wb_limite_recuperacion WHERE solicitado_en<now()-interval '15 minutes'");
   const limite=await m.query('SELECT count(*)::int AS n FROM public.wb_limite_recuperacion');
   if(limite[0].n>=30)return null;
   const res=await m.query(`WITH x AS (INSERT INTO public.wb_limite_recuperacion(huella) VALUES($1) ON CONFLICT(huella) DO UPDATE SET solicitado_en=now() WHERE wb_limite_recuperacion.solicitado_en<now()-interval '2 minutes' RETURNING huella) SELECT huella FROM x`,[clave]);
   if(!res.length||!correoPermitido(email))return null;
   const u=(await m.query('SELECT id,email FROM public.usuarios WHERE email=$1 AND correo_verificado_en IS NOT NULL AND NOT acceso_deshabilitado FOR UPDATE',[email]))[0];
   if(!u)return null;
   await m.query(`INSERT INTO public.wb_recuperaciones(usuario_id,huella,vence_en) VALUES($1,$2,now()+interval '15 minutes') ON CONFLICT(usuario_id) DO UPDATE SET huella=excluded.huella,vence_en=excluded.vence_en,usado=false`,[u.id,huella(token)]);
   return String(u.email);
  });
  // No esperar SMTP ni revelar si existe la cuenta. Fallo de entrega: solicitar de nuevo después del límite.
  if(destinatario)void enviarCorreoCuenta(destinatario,'Recupera tu contraseña de WorkBoard',`Solicitaste restablecer tu contraseña. Abre ${enlace} . El enlace vence en 15 minutos y solo sirve una vez. Si no lo solicitaste, ignora este correo.`).catch(()=>this.logger.warn('No se pudo entregar una recuperación de cuenta.'));
  return {mensaje:'Si la cuenta está habilitada y su correo verificado, recibirás un enlace. Revisa correo no deseado.'};
 }
 async restablecer(token:string,nueva:string){
  validarContrasena(nueva);
  const hash=huella(token);
  const ok=await this.db.transaction(async m=>{
   const r=(await m.query('SELECT usuario_id FROM public.wb_recuperaciones WHERE huella=$1 AND NOT usado AND vence_en>now()',[hash]))[0];
   if(!r)return false;
   const u=(await m.query('SELECT id FROM public.usuarios WHERE id=$1 AND NOT acceso_deshabilitado AND correo_verificado_en IS NOT NULL FOR UPDATE',[r.usuario_id]))[0];
   if(!u)return false;
   const t=(await m.query('SELECT usuario_id FROM public.wb_recuperaciones WHERE usuario_id=$1 AND huella=$2 AND NOT usado AND vence_en>now() FOR UPDATE',[u.id,hash]))[0];
   if(!t)return false;
   await m.query('UPDATE public.usuarios SET contrasena=$2,ultimo_acceso_en=NULL WHERE id=$1',[u.id,await bcrypt.hash(nueva,12)]);
   await m.query('UPDATE public.wb_recuperaciones SET usado=true WHERE usuario_id=$1',[u.id]);
   await m.query('UPDATE public.wb_sesiones SET revocada=true WHERE usuario_id=$1',[u.id]);
   await m.query('UPDATE public.wb_codigos_acceso SET usado=true WHERE usuario_id=$1',[u.id]);
   return true;
  });
  if(!ok)throw invalido();return {ok:true};
 }
 async invitar(tableroId:number,actorId:number,correo:string,rol:string){
  const email=correo.trim().toLowerCase(),token=tokenNuevo(),id=randomUUID();
  if(!servicioCorreoActivo()||!correoPermitido(email))throw new HttpException('Activa el correo y autoriza al destinatario antes de enviar invitaciones',HttpStatus.SERVICE_UNAVAILABLE);
  const enlace=enlaceCuenta('invitacion',token);
  const tablero=await this.db.transaction(async m=>{
   // Mismo bloqueo que las operaciones de miembros existentes.
   const b=(await m.query('SELECT id,nombre,archivado,eliminado,purgado FROM public.tableros WHERE id=$1 FOR UPDATE',[tableroId]))[0];
   const admin=(await m.query("SELECT 1 FROM public.miembros_tablero WHERE tablero_id=$1 AND usuario_id=$2 AND rol='admin'",[tableroId,actorId]))[0];
   if(!b||!admin||b.archivado||b.eliminado||b.purgado)throw new HttpException('No puedes invitar a este tablero',HttpStatus.FORBIDDEN);
   if((await m.query('SELECT 1 FROM public.miembros_tablero m JOIN public.usuarios u ON u.id=m.usuario_id WHERE m.tablero_id=$1 AND u.email=$2',[tableroId,email])).length)throw new HttpException('Ya es miembro',HttpStatus.CONFLICT);
   await m.query('SELECT pg_advisory_xact_lock(82731006)');
   const n=(await m.query("SELECT count(*)::int AS n FROM public.wb_invitaciones_pendientes WHERE actor_id=$1 AND creado_en>now()-interval '1 hour'",[actorId]))[0].n;
   if(n>=20)throw new HttpException('Límite de invitaciones por hora',HttpStatus.TOO_MANY_REQUESTS);
   const rows=await m.query(`WITH x AS (INSERT INTO public.wb_invitaciones_pendientes(id,tablero_id,actor_id,email,rol,huella,vence_en) VALUES($1,$2,$3,$4,$5,$6,now()+interval '48 hours') ON CONFLICT(tablero_id,email) DO UPDATE SET id=excluded.id,actor_id=excluded.actor_id,rol=excluded.rol,huella=excluded.huella,creado_en=now(),vence_en=excluded.vence_en,estado='pendiente' WHERE wb_invitaciones_pendientes.creado_en<now()-interval '2 minutes' RETURNING id) SELECT id FROM x`,[id,tableroId,actorId,email,rol,huella(token)]);
   if(!rows.length)throw new HttpException('Espera dos minutos antes de reenviar',HttpStatus.TOO_MANY_REQUESTS);
   return String(b.nombre);
  });
  try{await enviarCorreoCuenta(email,'Invitación a WorkBoard',`Te invitaron al tablero «${tablero}». Abre ${enlace} . Regístrate o inicia sesión con este mismo correo y acepta la invitación. También puedes pegar este código en Mi cuenta → Aceptar una invitación: ${token}. Vence en 48 horas. Si no la esperabas, ignórala.`);}
  catch(e){await this.db.query("UPDATE public.wb_invitaciones_pendientes SET estado='fallida' WHERE id=$1 AND estado='pendiente'",[id]);throw e;}
  return {estado:'pendiente',mensaje:'Correo enviado. Pendiente de aceptación.'};
 }
 async aceptar(token:string,usuarioId:number){
  if(!servicioCorreoActivo())throw new HttpException('La aceptación requiere verificación de correo activa',HttpStatus.SERVICE_UNAVAILABLE);
  const hash=huella(token);
  const result=await this.db.transaction(async m=>{
   const preliminar=(await m.query("SELECT tablero_id FROM public.wb_invitaciones_pendientes WHERE huella=$1 AND estado='pendiente' AND vence_en>now()",[hash]))[0];
   if(!preliminar)return null;
   const b=(await m.query('SELECT id,archivado,eliminado,purgado FROM public.tableros WHERE id=$1 FOR UPDATE',[preliminar.tablero_id]))[0];
   if(!b||b.archivado||b.eliminado||b.purgado)return null;
   const i=(await m.query("SELECT * FROM public.wb_invitaciones_pendientes WHERE huella=$1 AND estado='pendiente' AND vence_en>now() FOR UPDATE",[hash]))[0];
   const u=(await m.query('SELECT id,nombre,email FROM public.usuarios WHERE id=$1 AND correo_verificado_en IS NOT NULL AND NOT acceso_deshabilitado',[usuarioId]))[0];
   if(!i||!u||u.email!==i.email)return null;
   if(!(await m.query("SELECT 1 FROM public.miembros_tablero m JOIN public.usuarios u ON u.id=m.usuario_id WHERE m.tablero_id=$1 AND m.usuario_id=$2 AND m.rol='admin' AND NOT u.acceso_deshabilitado",[b.id,i.actor_id])).length)return null;
   const nuevo=(await m.query('WITH x AS (INSERT INTO public.miembros_tablero(tablero_id,usuario_id,rol) VALUES($1,$2,$3::public.rol_miembro) ON CONFLICT(tablero_id,usuario_id) DO NOTHING RETURNING id) SELECT id FROM x',[b.id,u.id,i.rol])).length;
   if(nuevo)await m.query('INSERT INTO public.historial_eventos(tablero_id,actor_id,texto) VALUES($1,$2,$3)',[b.id,u.id,'aceptó una invitación por correo como '+i.rol]);
   await m.query("UPDATE public.wb_invitaciones_pendientes SET estado='aceptada' WHERE id=$1",[i.id]);
   return {tableroId:Number(b.id)};
  });
  if(!result)throw new HttpException('Invitación no disponible para esta cuenta. Comprueba el correo, la vigencia y los permisos.',HttpStatus.FORBIDDEN);
  return result;
 }
 async listarInvitaciones(tableroId:number,actorId:number){
  if(!(await this.db.query("SELECT 1 FROM public.miembros_tablero m JOIN public.tableros b ON b.id=m.tablero_id WHERE m.tablero_id=$1 AND m.usuario_id=$2 AND m.rol='admin' AND NOT b.archivado AND NOT b.eliminado AND NOT b.purgado",[tableroId,actorId])).length)throw new HttpException('Sin permiso',HttpStatus.FORBIDDEN);
  return this.db.query(`SELECT id,email,rol,vence_en AS "venceEn", CASE WHEN estado='pendiente' AND vence_en<=now() THEN 'vencida' ELSE estado END AS estado FROM public.wb_invitaciones_pendientes WHERE tablero_id=$1 AND estado<>'aceptada' ORDER BY creado_en DESC`,[tableroId]);
 }
 async cancelarInvitacion(tableroId:number,actorId:number,id:string){
  return this.db.transaction(async m=>{
   const b=(await m.query('SELECT archivado,eliminado,purgado FROM public.tableros WHERE id=$1 FOR UPDATE',[tableroId]))[0];
   if(!b||b.archivado||b.eliminado||b.purgado||!(await m.query("SELECT 1 FROM public.miembros_tablero WHERE tablero_id=$1 AND usuario_id=$2 AND rol='admin'",[tableroId,actorId])).length)throw new HttpException('Sin permiso',HttpStatus.FORBIDDEN);
   await m.query("UPDATE public.wb_invitaciones_pendientes SET estado='cancelada' WHERE id=$1 AND tablero_id=$2 AND estado IN ('pendiente','fallida')",[id,tableroId]);return {ok:true};
  });
 }
}
