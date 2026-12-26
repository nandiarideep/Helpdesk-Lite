import { IsIn, IsNotEmpty, IsString } from "class-validator";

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
    @IsIn(['low', 'medium', 'high'])
    priority: 'low' | 'medium' | 'high';

    // for status field validation
    @IsIn(['open', 'closed', 'in-progress'])
    status: 'open' | 'closed' | 'In-Progress';
}
