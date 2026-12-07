
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const databaseConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432'),
  username: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME ?? 'workboard_bd',

  // Conexión segura con Neon.
  ssl: (process.env.DB_SSL ?? 'false').toLowerCase() === 'true',

  // Carga automática de las entidades.
  autoLoadEntities: true,

  // Sincronización de tablas durante el desarrollo.
  synchronize: (process.env.DB_SYNC ?? 'false').toLowerCase() === 'true',
});
