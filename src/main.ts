import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

// This import is required to use the ValidationPipe, which is a built-in feature of NestJS that provides a way to validate incoming requests based on defined DTOs (Data Transfer Objects). It helps ensure that the data received in requests meets certain criteria before being processed by the application.
import { ValidationPipe } from '@nestjs/common';

// This import is required to use the ResponseInterceptor, which is a custom interceptor that modifies the response structure of the application. It wraps the actual response data in a consistent format, typically including a success flag and the data itself. This helps standardize API responses across the application.
import { ResponseInterceptor } from './common/response.interceptor.js';

// This import is required to use the AllExceptionsFilter, which is a custom exception filter that catches and handles all exceptions thrown in the application. It allows for centralized error handling and can be used to format error responses consistently, log errors, or perform other actions when an exception occurs.
import { AllExceptionsFilter } from './common/all-exceptions.filter.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // to set the global prefix for all routes in the application. This means that all routes will be prefixed with 'api', so for example, if you have a route defined as '/users', it will be accessible at '/api/users'.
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