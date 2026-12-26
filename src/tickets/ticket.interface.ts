export interface Ticket {
    id: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    status: 'open' | 'closed' | 'in-progress';
    createdBy: string;
    createdOn: string;
    // updatedOn: string;
    image?: string
}