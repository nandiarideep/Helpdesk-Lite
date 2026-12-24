import { Controller, Get, Param, ParseIntPipe, Query, Post, Body, Patch, UseGuards } from '@nestjs/common';
import { TicketsService } from './tickets.service.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { FilterTicketsQueryDto } from './dto/filter-tickets-query.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import { StaffGuard } from './guards/staff.guard.js';

@Controller('tickets')
export class TicketsController {
    constructor(private readonly ticketsService: TicketsService) { }

    // normal get service
    // @Get()
    // findAll() {
    //     return this.ticketsService.findAll();
    // }

    // dynamic get service based on status and priority with query parameters, primitive individual approach
    // @Get()
    // findAll(
    //     @Query('status') status?: Ticket['status'],
    //     @Query('priority') priority?: Ticket['priority'],
    // ) {
    //     return this.ticketsService.findAll(status, priority);
    // }

    @Get()
    findAll(@Query() filters: FilterTicketsQueryDto) {
        return this.ticketsService.findAll(filters.status, filters.priority);
    }

    // dynamic get service based on id with error handling
    @Get(':id')
    // parseIntPipe is a built-in pipe in NestJS that automatically transforms and validates the incoming parameter to an integer. It ensures that the 'id' parameter is a valid integer before passing it to the service method. If the transformation fails (e.g., if the parameter is not a number), it will throw a BadRequestException, preventing further processing of the request.
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.ticketsService.findOne(id);
    }

    // post service to add a new ticket
    @Post()
    create(
        @Body() createTicketDto: CreateTicketDto
    ) {
        return this.ticketsService.create(createTicketDto);
    }

    // patch service to update an existing ticket  
    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateTicketDto: UpdateTicketDto
    ) {
        return this.ticketsService.update(id, updateTicketDto);
    }

    // patch service to close an existing ticket
    @UseGuards(StaffGuard)
    @Patch(':id/close')
    closeTicket(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.ticketsService.closeTicket(id);
    }
}
