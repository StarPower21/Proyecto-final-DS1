import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MiembroTablero } from '../miembros/miembro-tablero.entity';
import { Tablero } from '../tableros/tablero.entity';
import { Lista } from '../listas/lista.entity';
import { Tarjeta } from '../tarjetas/tarjeta.entity';
import { PermisosService } from './permisos.service';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([MiembroTablero, Tablero, Lista, Tarjeta])],
  providers: [PermisosService],
  exports: [PermisosService],
})
export class CommonModule {}
