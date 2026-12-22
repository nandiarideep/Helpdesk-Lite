import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Ticket } from './ticket.interface.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';

@Injectable()
export class TicketsService {

    // static collection of tickets for demonstration purposes
    private readonly tickets: Ticket[] = [
        { id: 1, subject: 'Ticket 1', description: 'Description for Ticket 1', priority: 'medium', status: 'open', createdAt: '2023-01-01T00:00:00Z' },
        { id: 2, subject: 'Ticket 2', description: 'Description for Ticket 2', priority: 'high', status: 'open', createdAt: '2023-01-02T00:00:00Z' },
        { id: 3, subject: 'Ticket 3', description: 'Description for Ticket 3', priority: 'low', status: 'closed', createdAt: '2023-01-03T00:00:00Z' },
    ];

    private nextTicketId = 4; // Initialize the next ticket ID

    // normal get service
    // findAll() {
    //     return this.tickets;
    // }

    // with filtering based on status and priority get service
    findAll(status?: Ticket['status'], priority?: Ticket['priority']) {
        return this.tickets.filter(ticket => {
            if (status && ticket.status !== status) {
                return false;
            }
            if (priority && ticket.priority !== priority) {
                return false;
            }
            return true;
        });
    }

    // dynamic get service based on id with error handling
    findOne(id: number) {
        const ticket = this.tickets.find(ticket => ticket.id === id)
        if (!ticket) {
            throw new NotFoundException(`Ticket with ID ${id} not found`);
        }
        return ticket;
    }

    // post service to add a new ticket
    create(createTicketDto: CreateTicketDto) {
        const ticket: Ticket = {
            id: this.nextTicketId++,
            subject: createTicketDto.subject,
            description: createTicketDto.description,
            priority: createTicketDto.priority,
            status: 'open', // default status for new tickets
            createdAt: new Date().toISOString(),
        }
        this.tickets.push(ticket);
        return ticket;
    }

    // patch service to update an existing ticket
    update(id: number, updateTicketDto: UpdateTicketDto) {
        const ticket = this.findOne(id); // This will throw NotFoundException if ticket doesn't exist

        // This is a check to ensure that closed tickets cannot be updated. If the ticket's status is 'closed', a BadRequestException is thrown, preventing any updates to that ticket. This enforces the business rule that closed tickets are immutable and cannot be modified after they have been closed.
        if (ticket.status === 'closed') {
            throw new BadRequestException(`Cannot update a closed ticket with ID ${id}`);
        }

        Object.assign(ticket, updateTicketDto); // Update the ticket with the provided fields
        return ticket;
    }

    // This is a method to close a ticket by its ID. It first retrieves the ticket using the findOne method, which will throw a NotFoundException if the ticket does not exist. If the ticket is found, its status is updated to 'closed', and the updated ticket is returned. This method allows for changing the status of a ticket to indicate that it has been resolved or completed.
    closeTicket(id: number) {
        const ticket = this.findOne(id); // This will throw NotFoundException if ticket doesn't exist

        if (ticket.status === 'closed') {
            throw new BadRequestException(`Ticket with ID ${id} is already closed`);
        }

        ticket.status = 'closed';
        return ticket;
    }
}
