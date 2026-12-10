import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MiembroTablero } from './miembro-tablero.entity';
import { MiembrosController } from './miembros.controller';
import { MiembrosService } from './miembros.service';

@Module({
  imports: [TypeOrmModule.forFeature([MiembroTablero])],
  controllers: [MiembrosController],
  providers: [MiembrosService],
})
export class MiembrosModule {}
