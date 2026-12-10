import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Put } from '@nestjs/common';
import { TarjetasService } from './tarjetas.service';
import { ActualizarChecklistItemDto, ActualizarTarjetaDto, AsignarEtiquetasDto, AsignarResponsablesDto, CopiarTarjetaDto, CrearChecklistItemDto, CrearComentarioDto, CrearLoteChecklistDto, CrearTarjetaDto, MoverTarjetaDto } from './dto/tarjetas.dto';
import { ReordenarDto } from '../listas/dto/listas.dto';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import type { UsuarioAutenticado } from '../auth/auth.types';

@Controller()
export class TarjetasController {
  constructor(private readonly tarjetasService: TarjetasService) {}

  @Post('listas/:listaId/tarjetas')
  crear(
    @Param('listaId', ParseIntPipe) listaId: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: CrearTarjetaDto,
  ) {
    return this.tarjetasService.crear(listaId, usuario.id, datos);
  }

  @Get('tarjetas/:id')
  obtenerDetalle(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ) {
    return this.tarjetasService.obtenerDetalle(id, usuario.id);
  }

  @Patch('tarjetas/:id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: ActualizarTarjetaDto,
  ) {
    return this.tarjetasService.actualizar(id, usuario.id, datos);
  }

  @Patch('tarjetas/:id/mover')
  mover(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: MoverTarjetaDto,
  ) {
    return this.tarjetasService.mover(id, usuario.id, datos);
  }

  @Patch('tarjetas/:id/reordenar')
  reordenar(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: ReordenarDto,
  ) {
    return this.tarjetasService.reordenar(id, usuario.id, datos.posicion);
  }

  @Put('tarjetas/:id/responsables')
  asignarResponsables(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: AsignarResponsablesDto,
  ) {
    return this.tarjetasService.asignarResponsables(id, usuario.id, datos);
  }

  @Put('tarjetas/:id/etiquetas')
  asignarEtiquetas(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: AsignarEtiquetasDto,
  ) {
    return this.tarjetasService.asignarEtiquetas(id, usuario.id, datos);
  }

  @Post('tarjetas/:id/checklist')
  crearItemChecklist(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: CrearChecklistItemDto,
  ) {
    return this.tarjetasService.crearItemChecklist(id, usuario.id, datos);
  }

  @Post('tarjetas/:id/checklist/lote')
  crearLoteChecklist(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: CrearLoteChecklistDto,
  ) {
    return this.tarjetasService.crearLoteChecklist(id, usuario.id, datos);
  }

  @Post('tarjetas/:id/copiar')
  copiar(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: CopiarTarjetaDto,
  ) {
    return this.tarjetasService.copiar(id, usuario.id, datos);
  }

  @Patch('tarjetas/:id/checklist/:itemId')
  actualizarItemChecklist(
    @Param('id', ParseIntPipe) id: number,
    @Param('itemId', ParseIntPipe) itemId: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: ActualizarChecklistItemDto,
  ) {
    return this.tarjetasService.actualizarItemChecklist(id, itemId, usuario.id, datos);
  }

  @Delete('tarjetas/:id/checklist/:itemId')
  eliminarItemChecklist(
    @Param('id', ParseIntPipe) id: number,
    @Param('itemId', ParseIntPipe) itemId: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ) {
    return this.tarjetasService.eliminarItemChecklist(id, itemId, usuario.id);
  }

  @Get('tarjetas/:id/comentarios')
  listarComentarios(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ) {
    return this.tarjetasService.listarComentarios(id, usuario.id);
  }

  @Post('tarjetas/:id/comentarios')
  crearComentario(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: CrearComentarioDto,
  ) {
    return this.tarjetasService.crearComentario(id, usuario.id, datos);
  }
}
