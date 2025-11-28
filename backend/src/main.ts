import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3001',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // app.setGlobalPrefix('api'); // ← REMOVE THIS LINE

  const config = new DocumentBuilder()
    .setTitle('HR Recruitment Subsystem API')
    .setDescription('API documentation for Recruitment, Onboarding, and Offboarding')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('recruitment', 'Recruitment process endpoints')
    .addTag('onboarding', 'Onboarding process endpoints')
    .addTag('offboarding', 'Offboarding process endpoints')
    .addTag('integration', 'Cross-subsystem integration endpoints')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document); // Swagger will still be at /api/docs

  const port = process.env.PORT || 3000;
  await app.listen(port);
  
  console.log('='.repeat(60));
  console.log(`🚀 Application running on: http://localhost:${port}`);
  console.log(`📚 API Documentation: http://localhost:${port}/api/docs`);
  console.log('='.repeat(60));
}

bootstrap();