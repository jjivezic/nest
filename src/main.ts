import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  // Use Pino logger instead of NestJS default
  // This routes NestJS internal logs (e.g. Module init, NestFactory logs) through Pino
  app.useLogger(app.get(Logger));

  // Security headers
  app.use(helmet());

  // CORS - built into NestJS
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  // Compression (gzip)
  app.use(compression());
  app.use(cookieParser());

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger / OpenAPI - native NestJS way
  const config = new DocumentBuilder()
    .setTitle('ERP API')
    .setDescription('ERP API Documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  const PORT = process.env.PORT ?? 3000;
  await app.listen(PORT);

  // Use Pino logger for startup messages
  const logger = app.get(Logger);
  logger.log(`🚀 Application started on http://localhost:${PORT}`);
  logger.log(`📚 API Docs: http://localhost:${PORT}/api-docs`);
}
bootstrap();
