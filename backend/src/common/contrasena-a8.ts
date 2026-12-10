import { HttpException,HttpStatus } from '@nestjs/common';
export function validarContrasena(valor:string):void {
 if(valor.length<8||Buffer.byteLength(valor,'utf8')>72||!/[A-Z]/.test(valor)||!/[a-z]/.test(valor)||!/[0-9]/.test(valor)||!/[\p{P}\p{S}]/u.test(valor))
  throw new HttpException('Usa mínimo 8 caracteres, mayúscula, minúscula, número y símbolo; máximo 72 bytes.',HttpStatus.BAD_REQUEST);
}
export function validarNombres(nombres:string,apellidos:string):string {
 const nombre=[nombres.trim(),apellidos.trim()].join(' ');
 if(!nombres.trim()||!apellidos.trim()||nombre.length>100)throw new HttpException('Nombres y apellidos son obligatorios; máximo 100 caracteres en total.',HttpStatus.BAD_REQUEST);
 return nombre;
}
