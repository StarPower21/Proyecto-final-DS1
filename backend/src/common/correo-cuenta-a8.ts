import { HttpException,HttpStatus } from '@nestjs/common';
import { correoPermitido } from './correo-acceso';
export function servicioCorreoActivo():boolean {
 const {transporteDisponible}=require('./transporte-correo') as typeof import('./transporte-correo');
 return transporteDisponible();
}
export function enlaceCuenta(ruta:string,token:string):string {
 let url:URL;
 try{url=new URL(process.env.MAIL_APP_URL??'');}catch{throw new HttpException('Configura la URL de WorkBoard',HttpStatus.SERVICE_UNAVAILABLE);}
 if(url.username||url.password||url.search||url.hash||!(url.protocol==='https:'||(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname))))throw new HttpException('Configura una URL HTTPS de WorkBoard (localhost solo para pruebas)',HttpStatus.SERVICE_UNAVAILABLE);
 return url.href.replace(/\/$/,'')+'/'+ruta+'#'+token;
}
export async function enviarCorreoCuenta(email:string,subject:string,text:string):Promise<void>{
 if(!servicioCorreoActivo()||!correoPermitido(email))throw new HttpException('Correo no disponible para este destinatario. Revisa la configuración del servicio.',HttpStatus.SERVICE_UNAVAILABLE);
 let t:{sendMail(x:object):Promise<unknown>;close():void}|undefined;
 try{const {crearTransporteCorreo}=require('./transporte-correo') as typeof import('./transporte-correo'); t=crearTransporteCorreo();
 await t!.sendMail({from:{name:'WorkBoard',address:process.env.MAIL_USER},to:email,subject,text});}
 catch{throw new HttpException('No se pudo enviar el correo. Reintenta más tarde.',HttpStatus.SERVICE_UNAVAILABLE);}
 finally{t?.close();}
}
