import { HttpException, HttpStatus } from '@nestjs/common';

/** En pruebas solo se envía a integrantes explícitamente autorizados. */
export function correoPermitido(email: string): boolean {
 const lista=(process.env.MAIL_ALLOWED_RECIPIENTS??'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
 return /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) && !/@(?:ejemplo\.com|example\.(?:com|org|net))$/i.test(email) && (lista.includes(email.toLowerCase())||(!lista.length&&process.env.MAIL_ALLOW_ALL==='true'));
}
export function exigeCodigo(): boolean { return process.env.AUTH_REQUIRE_EMAIL_CODE==='true'||process.env.MAIL_ENABLED==='true'; }
export async function enviarCodigo(email:string,codigo:string):Promise<void> {
 const {transporteDisponible,crearTransporteCorreo}=require('./transporte-correo') as typeof import('./transporte-correo');
 const user=process.env.MAIL_USER;
 if(!transporteDisponible()||!correoPermitido(email)) throw new HttpException('Verificación por correo no disponible para esta cuenta. Consulta al administrador.',HttpStatus.SERVICE_UNAVAILABLE);
 let transporte:{sendMail(x:object):Promise<unknown>;close():void}|undefined;
 try {
   transporte=crearTransporteCorreo();
   await transporte!.sendMail({from:{name:'WorkBoard',address:user},to:email,subject:'Código de acceso a WorkBoard',text:`Tu código de acceso es ${codigo}. Caduca en 10 minutos y solo puede usarse una vez. No lo compartas. Si no solicitaste el acceso, ignora este mensaje.`});
 }catch{throw new HttpException('No se pudo enviar el código. Intenta más tarde.',HttpStatus.SERVICE_UNAVAILABLE);}
 finally{transporte?.close();}
}
