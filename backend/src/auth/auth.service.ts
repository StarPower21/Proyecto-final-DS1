import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { UsuariosService } from '../usuarios/usuarios.service';
import { LoginDto } from './dto/login.dto';
import { JwtPayloadWorkBoard, obtenerJwtSecret } from './auth.types';

const EXPIRACION_SEGUNDOS = 30 * 60; // 30 minutos
// Hash de relleno para que el tiempo de respuesta sea similar aunque el email no exista.
const HASH_RELLENO = bcrypt.hashSync('relleno-no-valido', 10);

@Injectable()
export class AuthService {
  constructor(private readonly usuarios: UsuariosService) {}

  async login(datos: LoginDto) {
    const usuario = await this.usuarios.buscarPorEmailConContrasena(datos.email);
    const coincide = await bcrypt.compare(datos.contrasena, usuario?.contrasena ?? HASH_RELLENO);
    if (!usuario || !coincide) {
      // Mensaje genérico: no revela si falló el email o la contraseña.
      throw new HttpException('Credenciales inválidas', HttpStatus.UNAUTHORIZED);
    }

    const payload: JwtPayloadWorkBoard = { sub: usuario.id, email: usuario.email, nombre: usuario.nombre };
    const token = jwt.sign(payload, obtenerJwtSecret(), { expiresIn: EXPIRACION_SEGUNDOS });
    return {
      token,
      tipo: 'Bearer',
      expiraEnSegundos: EXPIRACION_SEGUNDOS,
      usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email },
    };
  }
}
