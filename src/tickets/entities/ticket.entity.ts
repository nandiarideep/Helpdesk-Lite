import {
    Entity,
    PrimaryColumn,
    Column,
} from 'typeorm';
import { TicketPriority, TicketStatus } from '../enums/ticket.enum.js';

@Entity('tickets')
export class TicketEntity {

    // id field
    @PrimaryColumn({ type: 'varchar', length: 50 })
    id: string;

    // created by field
    @Column({
        name: 'created_by',
        type: 'varchar',
        length: 100,
    })
    createdBy: string;

    // description field
    @Column({ type: 'text' })
    description: string;

    // priority field
    @Column({
        type: 'varchar',
        length: 20,
        default: 'medium',
    })
    priority: TicketPriority;

    // status field
    @Column({
        type: 'varchar',
        length: 20,
        default: 'open',
    })
    status: TicketStatus;

    // created on field
    @Column({
        name: 'created_on',
        type: 'timestamptz',
        default: () => 'CURRENT_TIMESTAMP',
    })
    createdOn: Date;
}