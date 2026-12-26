import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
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

  // CORS configuration
  app.enableCors({
    origin: [
      // these are all frontend domains of application to include
      'http://localhost:3001',
      'https://helpdesk-lite-beta-test.vercel.app'
    ],
    credentials: true
  })

  app.useGlobalInterceptors(new ResponseInterceptor());

  app.useGlobalFilters(new AllExceptionsFilter());

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();