import { Body, Controller, Post } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { RegistrarUsuarioDto } from './dto/registrar-usuario.dto';
import { Publico } from '../auth/publico.decorator';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  // El listado público de usuarios se eliminó (exponía emails). El registro es público.
  @Publico()
  @Post()
  registrar(@Body() datos: RegistrarUsuarioDto) {
    return this.usuariosService.registrar(datos);
  }
}
