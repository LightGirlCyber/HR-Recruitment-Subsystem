import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import cors from 'cors';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable cookie parsing
  app.use(cookieParser());

  app.use(cors({
  origin: 'http://localhost:3000', 
  credentials: true
}));

  await app.listen(process.env.PORT ?? 4000);
  console.log(`Server running on ${process.env.PORT}`)
}
bootstrap();
