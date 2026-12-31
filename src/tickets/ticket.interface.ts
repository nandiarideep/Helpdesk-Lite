import { TicketPriority, TicketStatus } from './enums/ticket.enum.js';

export interface Ticket {
    id: string;
    description: string;
    priority: TicketPriority;
    status: TicketStatus;
    createdBy: string;
    createdOn: string;
    // updatedOn: string;
    image?: string
}