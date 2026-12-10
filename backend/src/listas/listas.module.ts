import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lista } from './lista.entity';
import { ListasController } from './listas.controller';
import { ListasService } from './listas.service';

@Module({
  imports: [TypeOrmModule.forFeature([Lista])],
  controllers: [ListasController],
  providers: [ListasService],
})
export class ListasModule {}
