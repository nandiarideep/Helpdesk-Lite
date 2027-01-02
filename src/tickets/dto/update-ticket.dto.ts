import { PartialType, OmitType } from "@nestjs/mapped-types";
import { CreateTicketDto } from "./create-ticket.dto.js";
import { TicketStatus } from "../enums/ticket.enum.js";
import { IsEnum } from "class-validator";

export class UpdateTicketDto extends PartialType(
    OmitType(CreateTicketDto, ['createdBy'] as const)
) {
    @IsEnum(TicketStatus)
    status: TicketStatus;
}