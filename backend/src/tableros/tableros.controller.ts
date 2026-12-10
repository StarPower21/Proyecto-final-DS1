import { IsBoolean, IsOptional, IsInt, IsString, Matches, MaxLength, MinLength, Min, ValidateIf } from "class-validator";
import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { TablerosService } from './tableros.service';
import { CrearTableroDto } from './dto/crear-tablero.dto';
import { RenombrarTableroDto } from './dto/renombrar-tablero.dto';
import { ConsultaTableroDto, ListarTablerosDto } from './dto/consulta-tablero.dto';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import type { UsuarioAutenticado } from '../auth/auth.types';
class PerfilDto {
 @IsString() @Matches(/\S/) @MaxLength(100) nombre!:string;
 @IsOptional() @IsString() @Matches(/\S/) @MaxLength(100) nombres?:string;
 @IsOptional() @IsString() @Matches(/\S/) @MaxLength(100) apellidos?:string;
 @IsBoolean() correoRecordatorios!:boolean;
 @IsBoolean() correoInvitaciones!:boolean;
}
class ContrasenaDto {
 @IsString() @MinLength(1) @MaxLength(200) actual!:string;
 @IsString() @MinLength(8) @MaxLength(72) nueva!:string;
}
class ListaFinalDto {
 @ValidateIf((_o,v)=>v!==null) @IsInt() @Min(1) listaId!:number|null;
}
@Controller('tableros')
export class TablerosController {
  constructor(private readonly tablerosService: TablerosService) {}
  @Get() listarMios(@UsuarioActual() usuario:UsuarioAutenticado,@Query() consulta:ListarTablerosDto) { return this.tablerosService.listarPorUsuario(usuario.id,consulta.archivados==='true'); }
  @Post() crear(@UsuarioActual() usuario:UsuarioAutenticado,@Body() datos:CrearTableroDto) { return this.tablerosService.crear(usuario.id,datos); }
  @Get('perfil') perfil(@UsuarioActual() u:UsuarioAutenticado) {return this.tablerosService.perfil(u.id);}
  @Patch('perfil') actualizarPerfil(@UsuarioActual() u:UsuarioAutenticado,@Body() d:PerfilDto) {return this.tablerosService.actualizarPerfil(u.id,d);}
  @Patch('perfil/contrasena') cambiarContrasena(@UsuarioActual() u:UsuarioAutenticado,@Body() d:ContrasenaDto) {return this.tablerosService.cambiarContrasena(u.id,d.actual,d.nueva);}
  @Patch(':id/lista-final') listaFinal(@Param('id',ParseIntPipe) id:number,@UsuarioActual() u:UsuarioAutenticado,@Body() d:ListaFinalDto) {return this.tablerosService.definirListaFinal(id,u.id,d.listaId);}
  @Patch(':id/purgar') purgar(@Param('id',ParseIntPipe) id:number,@UsuarioActual() u:UsuarioAutenticado) {return this.tablerosService.purgar(id,u.id);}
  @Get(':id/tarjetas-archivadas') tarjetasArchivadas(@Param('id',ParseIntPipe) id:number,@UsuarioActual() u:UsuarioAutenticado){return this.tablerosService.tarjetasArchivadas(id,u.id);}
  @Patch(':id/tarjetas/:tarjetaId/archivar') archivarTarjeta(@Param('id',ParseIntPipe) id:number,@Param('tarjetaId',ParseIntPipe) t:number,@UsuarioActual() u:UsuarioAutenticado){return this.tablerosService.cambiarArchivoTarjeta(id,t,u.id,'archivar');}
  @Patch(':id/tarjetas/:tarjetaId/restaurar') restaurarTarjeta(@Param('id',ParseIntPipe) id:number,@Param('tarjetaId',ParseIntPipe) t:number,@UsuarioActual() u:UsuarioAutenticado){return this.tablerosService.cambiarArchivoTarjeta(id,t,u.id,'restaurar');}
  @Patch(':id/tarjetas/:tarjetaId/purgar') purgarTarjeta(@Param('id',ParseIntPipe) id:number,@Param('tarjetaId',ParseIntPipe) t:number,@UsuarioActual() u:UsuarioAutenticado){return this.tablerosService.cambiarArchivoTarjeta(id,t,u.id,'purgar');}
  @Patch(':id/listas/:listaId/purgar') purgarLista(@Param('id',ParseIntPipe) id:number,@Param('listaId',ParseIntPipe) l:number,@UsuarioActual() u:UsuarioAutenticado){return this.tablerosService.purgarLista(id,l,u.id);}
  @Get(':id') obtenerDetalle(@Param('id',ParseIntPipe) id:number,@UsuarioActual() usuario:UsuarioAutenticado,@Query() filtros:ConsultaTableroDto) { return this.tablerosService.obtenerDetalle(id,usuario.id,filtros); }
  @Patch(':id') renombrar(@Param('id',ParseIntPipe) id:number,@UsuarioActual() usuario:UsuarioAutenticado,@Body() datos:RenombrarTableroDto) { return this.tablerosService.renombrar(id,usuario.id,datos); }
  @Patch(':id/archivar') archivar(@Param('id',ParseIntPipe) id:number,@UsuarioActual() usuario:UsuarioAutenticado) { return this.tablerosService.archivar(id,usuario.id); }
  @Patch(':id/restaurar') restaurar(@Param('id',ParseIntPipe) id:number,@UsuarioActual() usuario:UsuarioAutenticado) { return this.tablerosService.restaurar(id,usuario.id); }
  @Patch(':id/papelera') eliminar(@Param('id',ParseIntPipe) id:number,@UsuarioActual() usuario:UsuarioAutenticado) { return this.tablerosService.cambiarPapelera(id,usuario.id,true); }
  @Patch(':id/recuperar') recuperar(@Param('id',ParseIntPipe) id:number,@UsuarioActual() usuario:UsuarioAutenticado) { return this.tablerosService.cambiarPapelera(id,usuario.id,false); }
}
