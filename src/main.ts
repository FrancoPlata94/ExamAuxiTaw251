import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.js';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { NestExpressApplication } from '@nestjs/platform-express';
import { UPLOADS_DIR } from './common/multer.config.js';
import { MulterExceptionFilter } from './common/filters/multer-exception.filter.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Archivos estáticos: http://localhost:3000/uploads/<archivo>
  app.useStaticAssets(UPLOADS_DIR, { prefix: '/uploads' });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Convierte el error de archivo demasiado grande (413) en 400, como pide el examen
  app.useGlobalFilters(new MulterExceptionFilter());

  const config = new DocumentBuilder()
    .setTitle('Sistema de Biblioteca')
    .setDescription('API REST para administrar el catálogo de libros')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  app.use(
    '/reference',
    apiReference({
      content: document,
      theme: 'elysiajs',
    }),
  );

  const configService = app.get(ConfigService);
  await app.listen(Number(configService.get('PORT') ?? 3000));
}

await bootstrap();
