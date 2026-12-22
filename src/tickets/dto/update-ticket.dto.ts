import { IsIn, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class UpdateTicketDto {
    // for patch request of subject
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    subject?: string;

    // for patch request of description
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    description?: string;

    // for patch request of priority
    @IsOptional()
    @IsIn(['low', 'medium', 'high'])
    @IsNotEmpty()
    priority?: 'low' | 'medium' | 'high';
}
