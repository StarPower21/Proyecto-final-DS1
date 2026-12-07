import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { TablerosService } from './tableros.service';
import { CrearTableroDto } from './dto/crear-tablero.dto';
import { RenombrarTableroDto } from './dto/renombrar-tablero.dto';
import { ConsultaTableroDto, ListarTablerosDto } from './dto/consulta-tablero.dto';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import type { UsuarioAutenticado } from '../auth/auth.types';

@Controller('tableros')
export class TablerosController {
  constructor(private readonly tablerosService: TablerosService) {}

  /** Tableros del usuario autenticado (activos; ?archivados=true para los archivados). */
  @Get()
  listarMios(@UsuarioActual() usuario: UsuarioAutenticado, @Query() consulta: ListarTablerosDto) {
    return this.tablerosService.listarPorUsuario(usuario.id, consulta.archivados === 'true');
  }

  @Post()
  crear(@UsuarioActual() usuario: UsuarioAutenticado, @Body() datos: CrearTableroDto) {
    return this.tablerosService.crear(usuario.id, datos);
  }

  @Get(':id')
  obtenerDetalle(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Query() filtros: ConsultaTableroDto,
  ) {
    return this.tablerosService.obtenerDetalle(id, usuario.id, filtros);
  }

  @Patch(':id')
  renombrar(
    @Param('id', ParseIntPipe) id: number,
    @UsuarioActual() usuario: UsuarioAutenticado,
    @Body() datos: RenombrarTableroDto,
  ) {
    return this.tablerosService.renombrar(id, usuario.id, datos);
  }

  @Patch(':id/archivar')
  archivar(@Param('id', ParseIntPipe) id: number, @UsuarioActual() usuario: UsuarioAutenticado) {
    return this.tablerosService.archivar(id, usuario.id);
  }

  @Patch(':id/restaurar')
  restaurar(@Param('id', ParseIntPipe) id: number, @UsuarioActual() usuario: UsuarioAutenticado) {
    return this.tablerosService.restaurar(id, usuario.id);
  }
}
