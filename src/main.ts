import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './filters/http-exception.filter';

async function bootstrap() {
  const application = await NestFactory.create(AppModule);

  application.useGlobalFilters(new HttpExceptionFilter());
  application.useGlobalPipes(new ValidationPipe());

  await application.listen(process.env.PORT ?? 3000);
}

void bootstrap();
