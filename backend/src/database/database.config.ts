import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export const databaseConfig = (): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: parseInt(process.env.DB_PORT ?? '5432'),
  username: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME ?? 'workboard_bd',
  autoLoadEntities: true,
  // Crea/actualiza las tablas automáticamente en desarrollo. Desactivar (DB_SYNC=false) en producción.
  synchronize: (process.env.DB_SYNC ?? 'true').toLowerCase() === 'true',
});
