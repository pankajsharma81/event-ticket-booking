import { Prisma } from '@prisma/client';
import { EventsService } from '../../../src/modules/events/events.service';
import { EventsRepo } from '../../../src/modules/events/events.repo';

jest.mock('../../../src/modules/events/events.repo');

const mockedRepo = jest.mocked(EventsRepo);

const futureDate = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
const pastDate = () => new Date(Date.now() - 24 * 60 * 60 * 1000);

const input = {
    code: 'EVT-001',
    name: 'Rock Night',
    venue: 'Delhi Arena',
    category: 'CONCERT' as const,
    event_date: futureDate(),
    ticket_price: 500,
    seats_available: 100,
};

const stored = {
    ...input,
    id: 1,
    uuid: 'event-uuid-1',
    ticket_price: new Prisma.Decimal(500),
    created_at: new Date(),
    updated_at: new Date(),
};

const another = { ...stored, id: 2, uuid: 'event-uuid-2', code: 'EVT-002' };

beforeEach(() => jest.clearAllMocks());

describe('EventsService.create', () => {
    it('creates an event when the code is unique', async () => {
        mockedRepo.findByCode.mockResolvedValue(null);
        mockedRepo.create.mockResolvedValue(stored);

        const result = await EventsService.create(input);

        expect(mockedRepo.create).toHaveBeenCalledWith(input);
        expect(result).toEqual(stored);
    });

    it('rejects a duplicate event code with 409', async () => {
        mockedRepo.findByCode.mockResolvedValue(stored);

        await expect(EventsService.create(input)).rejects.toMatchObject({ statusCode: 409 });
        expect(mockedRepo.create).not.toHaveBeenCalled();
    });

    it('rejects an event date in the past with 400', async () => {
        mockedRepo.findByCode.mockResolvedValue(null);

        await expect(
            EventsService.create({ ...input, event_date: pastDate() }),
        ).rejects.toMatchObject({ statusCode: 400 });
        expect(mockedRepo.create).not.toHaveBeenCalled();
    });
});

describe('EventsService.update', () => {
    it('rejects an unknown event with 404', async () => {
        mockedRepo.findByUuid.mockResolvedValue(null);

        await expect(EventsService.update('missing', { name: 'X' })).rejects.toMatchObject({
            statusCode: 404,
        });
    });

    it('rejects a code that belongs to another event with 409', async () => {
        mockedRepo.findByUuid.mockResolvedValue(stored);
        mockedRepo.findByCode.mockResolvedValue(another);

        await expect(
            EventsService.update(stored.uuid, { code: another.code }),
        ).rejects.toMatchObject({ statusCode: 409 });
        expect(mockedRepo.update).not.toHaveBeenCalled();
    });

    it('allows an event to keep its own code', async () => {
        mockedRepo.findByUuid.mockResolvedValue(stored);
        mockedRepo.update.mockResolvedValue(stored);

        await EventsService.update(stored.uuid, { code: stored.code, name: 'New Name' });

        expect(mockedRepo.update).toHaveBeenCalledWith(stored.uuid, {
            code: stored.code,
            name: 'New Name',
        });
    });

    it('rejects moving the event date into the past with 400', async () => {
        mockedRepo.findByUuid.mockResolvedValue(stored);

        await expect(
            EventsService.update(stored.uuid, { event_date: pastDate() }),
        ).rejects.toMatchObject({ statusCode: 400 });
        expect(mockedRepo.update).not.toHaveBeenCalled();
    });
});

describe('EventsService.remove', () => {
    it('rejects an unknown event with 404', async () => {
        mockedRepo.findByUuid.mockResolvedValue(null);

        await expect(EventsService.remove('missing')).rejects.toMatchObject({ statusCode: 404 });
        expect(mockedRepo.delete).not.toHaveBeenCalled();
    });

    it('deletes an existing event', async () => {
        mockedRepo.findByUuid.mockResolvedValue(stored);
        mockedRepo.delete.mockResolvedValue(stored);

        await EventsService.remove(stored.uuid);

        expect(mockedRepo.delete).toHaveBeenCalledWith(stored.uuid);
    });
});