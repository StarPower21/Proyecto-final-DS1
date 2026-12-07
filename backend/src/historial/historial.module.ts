import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistorialEvento } from './historial-evento.entity';
import { HistorialController } from './historial.controller';
import { HistorialService } from './historial.service';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([HistorialEvento])],
  controllers: [HistorialController],
  providers: [HistorialService],
  exports: [HistorialService],
})
export class HistorialModule {}
