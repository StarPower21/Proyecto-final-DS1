import { Body,Controller,Get,HttpCode,HttpStatus,Post,Param,ParseIntPipe,ParseUUIDPipe } from '@nestjs/common';
import { IsUUID,Matches,IsString,IsEmail,MaxLength,MinLength,IsIn,IsInt,Min } from 'class-validator';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Publico } from './publico.decorator';
import { UsuarioActual } from './usuario-actual.decorator';
import type { UsuarioAutenticado } from './auth.types';
class CodigoDto { @IsUUID('4') reto!:string; @IsString() @Matches(/^\d{6}$/) codigo!:string; }
class CorreoDto { @IsEmail() @MaxLength(150) email!:string; }
class TokenDto { @IsString() @Matches(/^[a-f0-9]{64}$/) token!:string; }
class ResetDto extends TokenDto { @IsString() @MinLength(8) @MaxLength(72) nueva!:string; }
class InvitacionDto extends CorreoDto { @IsInt() @Min(1) tableroId!:number; @IsIn(['admin','miembro','observador']) rol!:string; }
@Controller('auth')
export class AuthController {
 constructor(private readonly authService:AuthService){}
 @Publico() @Post('login') @HttpCode(HttpStatus.OK) login(@Body() datos:LoginDto){return this.authService.login(datos);}
 @Publico() @Post('verificar') @HttpCode(HttpStatus.OK) verificar(@Body() d:CodigoDto){return this.authService.verificar(d.reto,d.codigo);}
 @Publico() @Post('recuperar') @HttpCode(HttpStatus.OK) recuperar(@Body() d:CorreoDto){return this.authService.cuentas.solicitarRecuperacion(d.email);}
 @Publico() @Post('restablecer') @HttpCode(HttpStatus.OK) restablecer(@Body() d:ResetDto){return this.authService.cuentas.restablecer(d.token,d.nueva);}
 @Post('invitaciones') invitar(@UsuarioActual() u:UsuarioAutenticado,@Body() d:InvitacionDto){return this.authService.cuentas.invitar(d.tableroId,u.id,d.email,d.rol);}
 @Post('invitaciones/aceptar') aceptar(@UsuarioActual() u:UsuarioAutenticado,@Body() d:TokenDto){return this.authService.cuentas.aceptar(d.token,u.id);}
 @Get('invitaciones/:tableroId') listar(@UsuarioActual() u:UsuarioAutenticado,@Param('tableroId',ParseIntPipe) id:number){return this.authService.cuentas.listarInvitaciones(id,u.id);}
 @Post('invitaciones/:tableroId/:id/cancelar') cancelar(@UsuarioActual() u:UsuarioAutenticado,@Param('tableroId',ParseIntPipe) tableroId:number,@Param('id',new ParseUUIDPipe({version:'4'})) id:string){return this.authService.cuentas.cancelarInvitacion(tableroId,u.id,id);}
 @Post('logout') @HttpCode(HttpStatus.OK) logout(@UsuarioActual() u:UsuarioAutenticado){return this.authService.logout(u.id,u.sesionId);}
 @Get('yo') yo(@UsuarioActual() u:UsuarioAutenticado){return {id:u.id,nombre:u.nombre,email:u.email};}
}
