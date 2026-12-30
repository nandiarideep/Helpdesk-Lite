import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { TicketsController } from './tickets.controller.js';
import { TicketsService } from './tickets.service.js';
import { RequestLoggerMiddleware } from '../common/request-logger.middleware.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TicketEntity } from './entities/ticket.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([TicketEntity])
  ],
  controllers: [TicketsController],
  providers: [TicketsService]
})

export class TicketsModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RequestLoggerMiddleware)
      .forRoutes(TicketsController);
  }
}
