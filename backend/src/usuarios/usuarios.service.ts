import { HttpException,HttpStatus,Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Usuario } from './usuario.entity';
import { RegistrarUsuarioDto } from './dto/registrar-usuario.dto';
import { esViolacionUnicidad } from '../common/texto';
import { validarContrasena,validarNombres } from '../common/contrasena-a8';
import { correoPermitido,exigeCodigo } from '../common/correo-acceso';
@Injectable()
export class UsuariosService {
 constructor(@InjectRepository(Usuario) private readonly usuarios:Repository<Usuario>){}
 private normalizarEmail(email:string){return email.trim().toLowerCase();}
 buscarPorEmail(email:string){return this.usuarios.findOne({where:{email:this.normalizarEmail(email)}});}
 buscarPorEmailConContrasena(email:string){return this.usuarios.createQueryBuilder('usuario').addSelect('usuario.contrasena').where('usuario.email = :email',{email:this.normalizarEmail(email)}).getOne();}
 buscarPorId(id:number){return this.usuarios.findOne({where:{id}});}
 async registrar(datos:RegistrarUsuarioDto){
  const email=this.normalizarEmail(datos.email);
  if(exigeCodigo()&&!correoPermitido(email))throw new HttpException('El correo no está habilitado para las pruebas de WorkBoard',HttpStatus.FORBIDDEN);
  validarContrasena(datos.contrasena);
  const separados=datos.nombres!==undefined||datos.apellidos!==undefined;
  const nombre=separados?validarNombres(datos.nombres??'',datos.apellidos??''):datos.nombre.trim();
  if(await this.usuarios.findOne({where:{email}}))throw new HttpException('El email ya está registrado',HttpStatus.CONFLICT);
  const contrasena=await bcrypt.hash(datos.contrasena,12);
  try{const u=await this.usuarios.save(this.usuarios.create({nombre,nombres:separados?datos.nombres!.trim():null,apellidos:separados?datos.apellidos!.trim():null,email,contrasena}));return {id:u.id,nombre:u.nombre,email:u.email};}
  catch(e){if(esViolacionUnicidad(e))throw new HttpException('El email ya está registrado',HttpStatus.CONFLICT);throw e;}
 }
}
