import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import { TicketEntity } from './entities/ticket.entity.js';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';

@Injectable()
export class TicketsService {

    constructor(
        @InjectRepository(TicketEntity)
        private readonly ticketRepository: Repository<TicketEntity>
    ) { }

    // with filtering based on status and priority get service
    findAll(status?: TicketEntity['status'], priority?: TicketEntity['priority']) {
        return this.ticketRepository.find({
            where: {
                ...(status && { status }),
                ...(priority && { priority })
            },
        });
    }

    // dynamic get service based on id with error handling
    async findOne(id: string): Promise<TicketEntity> {
        const ticket = await this.ticketRepository.findOneBy({ id });
        if (!ticket) {
            throw new NotFoundException(`Ticket with ID ${id} not found`);
        }
        return ticket;
    }

    // post service to add a new ticket
    async create(createTicketDto: CreateTicketDto) {

        const ticket = this.ticketRepository.create({
            id: `TKT-${randomUUID()}`,
            createdBy: createTicketDto.createdBy,
            description: createTicketDto.description,
            priority: createTicketDto.priority,
            status: 'open',
        });

        return await this.ticketRepository.save(ticket);
    }

    // patch service to update an existing ticket
    async update(id: string, updateTicketDto: UpdateTicketDto) {
        const ticket = await this.findOne(id);

        if (ticket.status === 'closed') {
            throw new BadRequestException(`Cannot update a closed ticket with ID ${id}`);
        }

        Object.assign(ticket, updateTicketDto);
        return await this.ticketRepository.save(ticket);
    }

    // patch close a ticket with specific header send
    async closeTicket(id: string) {
        const ticket = await this.findOne(id);

        if (ticket.status === 'closed') {
            throw new BadRequestException(
                `Ticket with ID ${id} is already closed`,
            );
        }

        ticket.status = 'closed';

        return await this.ticketRepository.save(ticket);
    }
}
