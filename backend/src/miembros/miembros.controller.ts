import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { MiembrosService } from './miembros.service';
import { InvitarMiembroDto } from './dto/invitar-miembro.dto';
import { CambiarRolDto } from './dto/cambiar-rol.dto';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import type { UsuarioAutenticado } from '../auth/auth.types';

@Controller('tableros/:tableroId/miembros')
export class MiembrosController {
  constructor(private readonly miembrosService: MiembrosService) {}

  @Get()
  listar(@Param('tableroId', ParseIntPipe) tableroId: number, @UsuarioActual() usuario: UsuarioAutenticado) {
    return this.miembrosService.listar(tableroId, usuario.id);
  }

  @Post()
  invitar(
    @Param('tableroId', ParseIntPipe) tableroId: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: InvitarMiembroDto,
  ) {
    return this.miembrosService.invitar(tableroId, usuario.id, datos);
  }

  @Patch(':usuarioId')
  cambiarRol(
    @Param('tableroId', ParseIntPipe) tableroId: number,
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: CambiarRolDto,
  ) {
    return this.miembrosService.cambiarRol(tableroId, usuario.id, usuarioId, datos);
  }

  @Delete(':usuarioId')
  eliminar(
    @Param('tableroId', ParseIntPipe) tableroId: number,
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ) {
    return this.miembrosService.eliminar(tableroId, usuario.id, usuarioId);
  }
}
