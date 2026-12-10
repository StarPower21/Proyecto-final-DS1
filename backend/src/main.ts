
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Origenes autorizados para acceder a la API.
  const origenes = (
    process.env.CORS_ORIGINS ?? 'http://localhost:4200'
  )
    .split(',')
    .map((origen) => origen.trim())
    .filter(Boolean);

  app.enableCors({
    origin: origenes,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Compatible con el entorno local y Render.
  const puerto = Number(process.env.PORT ?? 3000);

  await app.listen(puerto, '0.0.0.0');
}

bootstrap();
