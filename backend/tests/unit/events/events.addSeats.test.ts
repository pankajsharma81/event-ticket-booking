import { Prisma } from '@prisma/client';
import { EventsService } from '../../../src/modules/events/events.service';
import { EventsRepo } from '../../../src/modules/events/events.repo';

jest.mock('../../../src/modules/events/events.repo');

const mockedRepo = jest.mocked(EventsRepo);

const stored = {
    id: 1,
    uuid: 'event-uuid-1',
    code: 'EVT-001',
    name: 'Rock Night',
    venue: 'Delhi Arena',
    category: 'CONCERT' as const,
    event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    ticket_price: new Prisma.Decimal(500),
    seats_available: 100,
    created_at: new Date(),
    updated_at: new Date(),
};

beforeEach(() => jest.clearAllMocks());

describe('EventsService.addSeats', () => {
    it('adds seats to an existing event', async () => {
        mockedRepo.findByUuid.mockResolvedValue(stored);
        mockedRepo.addSeats.mockResolvedValue({ ...stored, seats_available: 150 });

        const result = await EventsService.addSeats(stored.uuid, 50);

        expect(mockedRepo.addSeats).toHaveBeenCalledWith(stored.uuid, 50);
        expect(result.seats_available).toBe(150);
    });

    it('rejects an unknown event with 404', async () => {
        mockedRepo.findByUuid.mockResolvedValue(null);

        await expect(EventsService.addSeats('missing', 10)).rejects.toMatchObject({ statusCode: 404 });
        expect(mockedRepo.addSeats).not.toHaveBeenCalled();
    });

    it.each([0, -5, 1.5])('rejects %p seats with 400', async (seats) => {
        mockedRepo.findByUuid.mockResolvedValue(stored);

        await expect(EventsService.addSeats(stored.uuid, seats)).rejects.toMatchObject({ statusCode: 400 });
        expect(mockedRepo.addSeats).not.toHaveBeenCalled();
    });
});