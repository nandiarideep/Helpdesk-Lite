import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TicketsService } from './tickets.service.js';
import { TicketEntity } from './entities/ticket.entity.js';
import { TicketStatus } from './enums/ticket.enum.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('TicketsService', () => {
    let service: TicketsService;

    const mockTicketRepository = {
        findOne: vi.fn(),
        save: vi.fn(),
        find: vi.fn(),
        create: vi.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                TicketsService,
                {
                    provide: getRepositoryToken(TicketEntity),
                    useValue: mockTicketRepository,
                },
            ],
        }).compile();

        service = module.get<TicketsService>(TicketsService);

        vi.clearAllMocks();
    });

    describe('updateStatus', () => {
        it('should allow OPEN to IN_PROGRESS', async () => {
            const ticket = {
                id: 1,
                subject: 'Login issue',
                status: TicketStatus.OPEN,
            };

            mockTicketRepository.findOne.mockResolvedValue(ticket);
            mockTicketRepository.save.mockImplementation((data) =>
                Promise.resolve(data),
            );

            const result = await service.updateStatus(
                1,
                TicketStatus.IN_PROGRESS,
            );

            expect(result.status).toBe(TicketStatus.IN_PROGRESS);
            expect(mockTicketRepository.save).toHaveBeenCalled();
        });

        it('should reject CLOSED to OPEN', async () => {
            const ticket = {
                id: 1,
                subject: 'Login issue',
                status: TicketStatus.CLOSED,
            };

            mockTicketRepository.findOne.mockResolvedValue(ticket);

            await expect(
                service.updateStatus(1, TicketStatus.OPEN),
            ).rejects.toThrow(
                'Cannot change ticket status from closed to open',
            );

            expect(mockTicketRepository.save).not.toHaveBeenCalled();
        });

        it('should throw error when ticket does not exist', async () => {
            mockTicketRepository.findOne.mockResolvedValue(null);

            await expect(
                service.updateStatus(999, TicketStatus.IN_PROGRESS),
            ).rejects.toThrow('Ticket not found');
        });
    });
});