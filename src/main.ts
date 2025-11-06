import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('bootstrap');
  const configService = app.get(ConfigService);

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  const port = configService.get<number>('PORT');
  if (!port) {
      logger.error('La variable de entorno PORT es requerida y debe ser un número.');
      throw new Error('Configuración de PORT faltante.');
  }

  await app.listen(port);

  logger.log(`🚀 Servidor corriendo en el puerto: ${port}`);
  
}
bootstrap();
