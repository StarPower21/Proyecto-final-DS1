import { HttpException,HttpStatus,Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { createHmac,randomInt,randomUUID,timingSafeEqual } from 'node:crypto';
import { CuentasA8 } from './cuentas-a8';
import { DataSource,EntityManager } from 'typeorm';
import { UsuariosService } from '../usuarios/usuarios.service';
import { LoginDto } from './dto/login.dto';
import { obtenerJwtSecret,JwtPayloadWorkBoard } from './auth.types';
import { correoPermitido,enviarCodigo,exigeCodigo } from '../common/correo-acceso';
const HASH_RELLENO=bcrypt.hashSync('relleno-no-valido',10);
const MAX_SEG=12*60*60;
const invalido=()=>new HttpException('Credenciales o código inválidos',HttpStatus.UNAUTHORIZED);
function huella(reto:string,codigo:string){return createHmac('sha256',obtenerJwtSecret()).update('wb-email-code:'+reto+':'+codigo).digest('hex');}
@Injectable()
export class AuthService {
 readonly cuentas:CuentasA8;
 constructor(private readonly usuarios:UsuariosService,private readonly db:DataSource){this.cuentas=new CuentasA8(db);}
 async login(datos:LoginDto){
   const u=await this.usuarios.buscarPorEmailConContrasena(datos.email);
   const coincide=await bcrypt.compare(datos.contrasena,u?.contrasena??HASH_RELLENO);
   if(!u||!coincide)throw invalido();
   // Recheck the password hash under the same user lock used by password reset.
   // Prevent an old successful comparison from issuing a session after revocation.
   const requiere=exigeCodigo();
   const sesion=await this.db.transaction(async m=>{
     const vigente=await this.comprobarVigencia(m,u.id,u.contrasena);
     if(!requiere)return this.crearSesion(m,u);
     if(vigente.correo_reciente)return this.crearSesion(m,u,true);
     return null;
   });
   if(sesion)return sesion;
   if(!correoPermitido(u.email)||process.env.MAIL_ENABLED!=='true')throw new HttpException('Verificación por correo no disponible para esta cuenta',HttpStatus.SERVICE_UNAVAILABLE);
   const reto=randomUUID(),codigo=String(randomInt(0,1000000)).padStart(6,'0');
   await this.db.transaction(async m=>{
     await this.comprobarVigencia(m,u.id,u.contrasena);
     const filas=await m.query(`WITH solicitud AS (INSERT INTO public.wb_codigos_acceso(usuario_id,reto,huella,vence_en)
       VALUES($1,$2,$3,now()+interval '10 minutes') ON CONFLICT(usuario_id) DO UPDATE SET reto=excluded.reto,huella=excluded.huella,vence_en=excluded.vence_en,creado_en=now(),intentos=0,usado=false
       WHERE wb_codigos_acceso.creado_en<=now()-interval '90 seconds' RETURNING reto) SELECT reto FROM solicitud`,[u.id,reto,huella(reto,codigo)]);
     if(!filas.length)throw new HttpException('Espera 90 segundos antes de solicitar otro código',HttpStatus.TOO_MANY_REQUESTS);
   });
   await enviarCodigo(u.email,codigo);
   return {requiereCodigo:true as const,reto};
 }
 private async comprobarVigencia(m:EntityManager,id:number,hash:string){
   const u=(await m.query('SELECT contrasena,acceso_deshabilitado,(correo_verificado_en IS NOT NULL AND ultimo_acceso_en IS NOT NULL AND ultimo_acceso_en>now()-interval \'30 days\') AS correo_reciente FROM public.usuarios WHERE id=$1 FOR UPDATE',[id]))[0];
   if(!u||u.acceso_deshabilitado||u.contrasena!==hash)throw invalido();
   return u;
 }
 async verificar(reto:string,codigo:string){
   const result=await this.db.transaction(async manager=>{
     const candidato=(await manager.query('SELECT usuario_id FROM public.wb_codigos_acceso WHERE reto=$1',[reto]))[0];
     if(!candidato)return null;
     // Lock user first, then code, consistently with password changes.
     const usuario=(await manager.query('SELECT id FROM public.usuarios WHERE id=$1 AND NOT acceso_deshabilitado FOR UPDATE',[candidato.usuario_id]))[0];
     if(!usuario)return null;
     const rows=await manager.query(`SELECT c.*,u.nombre,u.email,u.acceso_deshabilitado FROM public.wb_codigos_acceso c JOIN public.usuarios u ON u.id=c.usuario_id WHERE reto=$1 AND c.usuario_id=$2 FOR UPDATE OF c`,[reto,usuario.id]);
     const c=rows[0];if(!c||c.usado||c.intentos>=5||new Date(c.vence_en).getTime()<=Date.now()||c.acceso_deshabilitado)return null;
     const a=Buffer.from(c.huella,'hex'),b=Buffer.from(huella(reto,codigo),'hex');
     if(a.length!==b.length||!timingSafeEqual(a,b)){await manager.query('UPDATE public.wb_codigos_acceso SET intentos=intentos+1 WHERE reto=$1',[reto]);return null;}
     await manager.query('UPDATE public.wb_codigos_acceso SET usado=true WHERE reto=$1',[reto]);
     await manager.query('UPDATE public.usuarios SET correo_verificado_en=now() WHERE id=$1',[c.usuario_id]);
     return this.crearSesion(manager,{id:Number(c.usuario_id),nombre:String(c.nombre),email:String(c.email)},true);
   });
   if(!result)throw invalido();return result;
 }
 private async crearSesion(m:EntityManager,u:{id:number;nombre:string;email:string},confirmado=false){
   if(confirmado)await m.query('UPDATE public.usuarios SET ultimo_acceso_en=now() WHERE id=$1',[u.id]);
   const sid=randomUUID();await m.query("INSERT INTO public.wb_sesiones(id,usuario_id,vence_en,correo_confirmado) VALUES($1,$2,now()+interval '12 hours',$3)",[sid,u.id,confirmado]);
   const payload:JwtPayloadWorkBoard={sub:u.id,nombre:u.nombre,email:u.email,sid};
   return {token:jwt.sign(payload,obtenerJwtSecret(),{expiresIn:MAX_SEG}),tipo:'Bearer',expiraEnSegundos:MAX_SEG,usuario:{id:u.id,nombre:u.nombre,email:u.email}};
 }
 async logout(id:number,sid?:string){if(sid)await this.db.query('UPDATE public.wb_sesiones SET revocada=true WHERE id=$1 AND usuario_id=$2',[sid,id]);return {mensaje:'Sesión cerrada'};}
}
