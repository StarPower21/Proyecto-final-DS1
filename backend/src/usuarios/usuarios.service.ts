import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Usuario } from './usuario.entity';
import { RegistrarUsuarioDto } from './dto/registrar-usuario.dto';
import { esViolacionUnicidad } from '../common/texto';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario) private readonly usuarios: Repository<Usuario>,
  ) {}

  private normalizarEmail(email: string) {
    return email.trim().toLowerCase();
  }

  buscarPorEmail(email: string) {
    return this.usuarios.findOne({ where: { email: this.normalizarEmail(email) } });
  }

  /** Devuelve el usuario incluyendo el hash de contraseña (solo para login). */
  buscarPorEmailConContrasena(email: string) {
    return this.usuarios
      .createQueryBuilder('usuario')
      .addSelect('usuario.contrasena')
      .where('usuario.email = :email', { email: this.normalizarEmail(email) })
      .getOne();
  }

  buscarPorId(id: number) {
    return this.usuarios.findOne({ where: { id } });
  }

  async registrar(datos: RegistrarUsuarioDto) {
    const email = this.normalizarEmail(datos.email);
    const existe = await this.usuarios.findOne({ where: { email } });
    if (existe) {
      throw new HttpException('El email ya está registrado', HttpStatus.CONFLICT);
    }
    const contrasena = await bcrypt.hash(datos.contrasena, 10);
    try {
      const usuario = await this.usuarios.save(
        this.usuarios.create({ nombre: datos.nombre.trim(), email, contrasena }),
      );
      return { id: usuario.id, nombre: usuario.nombre, email: usuario.email };
    } catch (error) {
      if (esViolacionUnicidad(error)) {
        throw new HttpException('El email ya está registrado', HttpStatus.CONFLICT);
      }
      throw error;
    }
  }
}
