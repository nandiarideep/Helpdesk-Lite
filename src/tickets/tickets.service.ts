import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import { TicketEntity } from './entities/ticket.entity.js';
import { TICKET_TRANSITIONS } from './constants/ticket-transitions.js';
import { TicketStatus } from './enums/ticket.enum.js';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';

// id generator function
const generateTicketId = () => {
    return `TKT-${randomBytes(3).toString('hex').toUpperCase()}`;
};

@Injectable()
export class TicketsService {

    // required for enums transitions
    private validateStatusTransition(
        currentStatus: TicketStatus,
        newStatus: TicketStatus,
    ): void {
        const allowedStatuses = TICKET_TRANSITIONS[currentStatus];

        if (!allowedStatuses.includes(newStatus)) {
            throw new BadRequestException(
                `Cannot change ticket status from ${currentStatus} to ${newStatus}`,
            );
        }
    }

    // required to use postgres table entities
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
            id: generateTicketId(),
            createdBy: createTicketDto.createdBy,
            description: createTicketDto.description,
            priority: createTicketDto.priority,
            status: TicketStatus.OPEN,
        });

        return await this.ticketRepository.save(ticket);
    }

    // patch service to update an existing ticket
    async update(id: string, updateTicketDto: UpdateTicketDto) {
        const ticket = await this.findOne(id);

        if (ticket.status === TicketStatus.CLOSED) {
            throw new BadRequestException(`Cannot update a closed ticket with ID ${id}`);
        }

        Object.assign(ticket, updateTicketDto);
        return await this.ticketRepository.save(ticket);
    }

    // status update service
    async updateStatus(
        id: string | number,
        newStatus: TicketStatus,
    ) {
        const ticket = await this.ticketRepository.findOne({
            where: { id: String(id) },
        });

        if (!ticket) {
            throw new NotFoundException('Ticket not found');
        }

        this.validateStatusTransition(ticket.status, newStatus);

        ticket.status = newStatus;

        return this.ticketRepository.save(ticket);
    }

    // patch close a ticket with specific header send
    async closeTicket(id: string) {
        const ticket = await this.findOne(id);

        if (ticket.status === TicketStatus.CLOSED) {
            throw new BadRequestException(
                `Ticket with ID ${id} is already closed`,
            );
        }

        ticket.status = TicketStatus.CLOSED;

        return await this.ticketRepository.save(ticket);
    }
}
