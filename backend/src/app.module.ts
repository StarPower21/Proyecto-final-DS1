import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { CommonModule } from './common/common.module';
import { AuthModule } from './auth/auth.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { TablerosModule } from './tableros/tableros.module';
import { MiembrosModule } from './miembros/miembros.module';
import { ListasModule } from './listas/listas.module';
import { TarjetasModule } from './tarjetas/tarjetas.module';
import { EtiquetasModule } from './etiquetas/etiquetas.module';
import { HistorialModule } from './historial/historial.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    CommonModule,
    HistorialModule,
    AuthModule,
    UsuariosModule,
    TablerosModule,
    MiembrosModule,
    ListasModule,
    TarjetasModule,
    EtiquetasModule,
  ],
})
export class AppModule {}
