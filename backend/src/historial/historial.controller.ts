import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { HistorialService } from './historial.service';
import { PermisosService } from '../common/permisos.service';
import { UsuarioActual } from '../auth/usuario-actual.decorator';
import type { UsuarioAutenticado } from '../auth/auth.types';
import { ConsultaHistorialDto } from './dto/consulta-historial.dto';

// Solo lectura: no existen rutas para editar ni eliminar el historial.
@Controller('tableros/:tableroId/historial')
export class HistorialController {
  constructor(
    private readonly historialService: HistorialService,
    private readonly permisos: PermisosService,
  ) {}

  @Get()
  async listar(
    @Param('tableroId', ParseIntPipe) tableroId: number,
    @Query() consulta: ConsultaHistorialDto,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ) {
    await this.permisos.exigirMiembro(usuario.id, tableroId);
    return this.historialService.listarPorTablero(tableroId, consulta.limite, consulta.desplazamiento);
  }
}
