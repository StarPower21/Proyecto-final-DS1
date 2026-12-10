import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ListasService } from './listas.service';
import { ActualizarListaDto, CopiarListaDto, CrearListaDto, MoverTodasDto, OrdenarTarjetasDto, ReordenarDto } from './dto/listas.dto';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import type { UsuarioAutenticado } from '../auth/auth.types';

@Controller('tableros/:tableroId/listas')
export class ListasController {
  constructor(private readonly listasService: ListasService) {}

  @Get()
  listar(@Param('tableroId', ParseIntPipe) tableroId: number, @UsuarioActual() usuario: UsuarioAutenticado, @Query('archivadas') archivadas?: string) {
    return this.listasService.listar(tableroId, usuario.id, archivadas === 'true');
  }

  @Post()
  crear(
    @Param('tableroId', ParseIntPipe) tableroId: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: CrearListaDto,
  ) {
    return this.listasService.crear(tableroId, usuario.id, datos);
  }

  /** Renombrar, cambiar el color y/o cambiar el límite WIP. */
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

  @Post(':listaId/copiar')
  copiar(@Param('tableroId', ParseIntPipe) tableroId: number, @Param('listaId', ParseIntPipe) listaId: number, @UsuarioActual() usuario: UsuarioAutenticado, @Body() datos: CopiarListaDto) {
    return this.listasService.copiar(tableroId, listaId, usuario.id, datos);
  }

  @Patch(':listaId/mover-todas')
  moverTodas(@Param('tableroId', ParseIntPipe) tableroId: number, @Param('listaId', ParseIntPipe) listaId: number, @UsuarioActual() usuario: UsuarioAutenticado, @Body() datos: MoverTodasDto) {
    return this.listasService.moverTodas(tableroId, listaId, usuario.id, datos);
  }

  @Patch(':listaId/ordenar-tarjetas')
  ordenarTarjetas(@Param('tableroId', ParseIntPipe) tableroId: number, @Param('listaId', ParseIntPipe) listaId: number, @UsuarioActual() usuario: UsuarioAutenticado, @Body() datos: OrdenarTarjetasDto) {
    return this.listasService.ordenarTarjetas(tableroId, listaId, usuario.id, datos);
  }

  @Patch(':listaId/restaurar')
  restaurar(@Param('tableroId', ParseIntPipe) tableroId: number, @Param('listaId', ParseIntPipe) listaId: number, @UsuarioActual() usuario: UsuarioAutenticado) {
    return this.listasService.restaurar(tableroId, listaId, usuario.id);
  }
}
