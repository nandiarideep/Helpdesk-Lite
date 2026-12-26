import { IsIn, IsOptional } from "class-validator";

export class FilterTicketsQueryDto {

    // for status filtering
    @IsOptional()
    @IsIn(['open', 'closed', 'in-progress'])
    status?: 'open' | 'closed' | 'in-progress';

    // for priority filtering
    @IsOptional()
    @IsIn(['low', 'medium', 'high'])
    priority?: 'low' | 'medium' | 'high';
}
