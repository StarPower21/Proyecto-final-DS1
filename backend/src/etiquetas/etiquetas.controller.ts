import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { EtiquetasService } from './etiquetas.service';
import { CrearEtiquetaDto } from './dto/crear-etiqueta.dto';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import type { UsuarioAutenticado } from '../auth/auth.types';

@Controller('tableros/:tableroId/etiquetas')
export class EtiquetasController {
  constructor(private readonly etiquetasService: EtiquetasService) {}

  @Get()
  listar(@Param('tableroId', ParseIntPipe) tableroId: number, @UsuarioActual() usuario: UsuarioAutenticado) {
    return this.etiquetasService.listar(tableroId, usuario.id);
  }

  @Post()
  crear(
    @Param('tableroId', ParseIntPipe) tableroId: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: CrearEtiquetaDto,
  ) {
    return this.etiquetasService.crear(tableroId, usuario.id, datos);
  }
}
