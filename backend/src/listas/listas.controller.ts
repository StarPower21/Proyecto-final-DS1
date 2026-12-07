import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ListasService } from './listas.service';
import { ActualizarListaDto, CrearListaDto, ReordenarDto } from './dto/listas.dto';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import type { UsuarioAutenticado } from '../auth/auth.types';

@Controller('tableros/:tableroId/listas')
export class ListasController {
  constructor(private readonly listasService: ListasService) {}

  @Get()
  listar(@Param('tableroId', ParseIntPipe) tableroId: number, @UsuarioActual() usuario: UsuarioAutenticado) {
    return this.listasService.listar(tableroId, usuario.id);
  }

  @Post()
  crear(
    @Param('tableroId', ParseIntPipe) tableroId: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: CrearListaDto,
  ) {
    return this.listasService.crear(tableroId, usuario.id, datos);
  }

  /** Renombrar y/o cambiar el límite WIP. */
  @Patch(':listaId')
  actualizar(
    @Param('tableroId', ParseIntPipe) tableroId: number,
    @Param('listaId', ParseIntPipe) listaId: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: ActualizarListaDto,
  ) {
    return this.listasService.actualizar(tableroId, listaId, usuario.id, datos);
  }

  @Patch(':listaId/reordenar')
  reordenar(
    @Param('tableroId', ParseIntPipe) tableroId: number,
    @Param('listaId', ParseIntPipe) listaId: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: ReordenarDto,
  ) {
    return this.listasService.reordenar(tableroId, listaId, usuario.id, datos);
  }

  @Patch(':listaId/archivar')
  archivar(
    @Param('tableroId', ParseIntPipe) tableroId: number,
    @Param('listaId', ParseIntPipe) listaId: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ) {
    return this.listasService.archivar(tableroId, listaId, usuario.id);
  }
}
