import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tarjeta } from './tarjeta.entity';
import { ChecklistItem } from './checklist-item.entity';
import { Comentario } from './comentario.entity';
import { TarjetasController } from './tarjetas.controller';
import { TarjetasService } from './tarjetas.service';

@Module({
  imports: [TypeOrmModule.forFeature([Tarjeta, ChecklistItem, Comentario])],
  controllers: [TarjetasController],
  providers: [TarjetasService],
})
export class TarjetasModule {}
