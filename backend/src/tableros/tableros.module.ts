import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tablero } from './tablero.entity';
import { MiembroTablero } from '../miembros/miembro-tablero.entity';
import { Lista } from '../listas/lista.entity';
import { Tarjeta } from '../tarjetas/tarjeta.entity';
import { Comentario } from '../tarjetas/comentario.entity';
import { Etiqueta } from '../etiquetas/etiqueta.entity';
import { TablerosController } from './tableros.controller';
import { TablerosService } from './tableros.service';

@Module({
  imports: [TypeOrmModule.forFeature([Tablero, MiembroTablero, Lista, Tarjeta, Comentario, Etiqueta])],
  controllers: [TablerosController],
  providers: [TablerosService],
})
export class TablerosModule {}
