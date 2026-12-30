import {
    Entity,
    PrimaryColumn,
    Column,
} from 'typeorm';

@Entity('tickets')
export class TicketEntity {

    @PrimaryColumn({ type: 'varchar', length: 50 })
    id: string;

    @Column({
        name: 'created_by',
        type: 'varchar',
        length: 100,
    })
    createdBy: string;

    @Column({ type: 'text' })
    description: string;

    @Column({
        type: 'varchar',
        length: 20,
        default: 'medium',
    })
    priority: 'low' | 'medium' | 'high';

    @Column({
        type: 'varchar',
        length: 20,
        default: 'open',
    })
    status: 'open' | 'in_progress' | 'closed';

    @Column({
        name: 'created_on',
        type: 'timestamptz',
        default: () => 'CURRENT_TIMESTAMP',
    })
    createdOn: Date;
}