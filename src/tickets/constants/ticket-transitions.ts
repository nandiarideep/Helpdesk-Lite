import { TicketStatus } from "../enums/ticket.enum.js";

export const TICKET_TRANSITIONS: Record<
    TicketStatus,
    TicketStatus[]
> = {
    [TicketStatus.OPEN]: [
        TicketStatus.IN_PROGRESS,
        TicketStatus.CLOSED,
    ],

    [TicketStatus.IN_PROGRESS]: [
        TicketStatus.RESOLVED,
        TicketStatus.OPEN,
    ],

    [TicketStatus.RESOLVED]: [
        TicketStatus.CLOSED,
        TicketStatus.IN_PROGRESS,
    ],

    [TicketStatus.CLOSED]: [],
};