import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
// This import is required to use the ValidationPipe, which is a built-in feature of NestJS that provides a way to validate incoming requests based on defined DTOs (Data Transfer Objects). It helps ensure that the data received in requests meets certain criteria before being processed by the application.
import { ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './common/response.interceptor.js';
import { AllExceptionsFilter } from './common/all-exceptions.filter.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // automatically remove properties that do not have any decorators in the DTO
      forbidNonWhitelisted: true, // throw an error if non-whitelisted properties are present in the request
      transform: true, // automatically transform payloads to be objects typed according to their DTO classes
    })
  );

  app.useGlobalInterceptors(new ResponseInterceptor());

  app.useGlobalFilters(new AllExceptionsFilter());

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();