import { IsIn, IsOptional } from "class-validator";
import { TicketPriority, TicketStatus } from "../enums/ticket.enum.js";

export class FilterTicketsQueryDto {

    // for status filtering
    @IsOptional()
    @IsIn([TicketStatus.OPEN, TicketStatus.CLOSED, TicketStatus.IN_PROGRESS])
    status?: TicketStatus;

    // for priority filtering
    @IsOptional()
    @IsIn(Object.values(TicketPriority))
    priority?: TicketPriority;
}
