import { IsIn, IsNotEmpty, IsString } from "class-validator";
import { TicketPriority } from "../enums/ticket.enum.js";

export class CreateTicketDto {

    // for createdBy field validation
    @IsString()
    @IsNotEmpty()
    createdBy: string;

    // for description field validation
    @IsString()
    @IsNotEmpty()
    description: string;

    // for priority field validation
    @IsIn(Object.values(TicketPriority))
    priority: TicketPriority;
}
