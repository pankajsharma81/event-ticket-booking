import { Prisma } from '@prisma/client';
import { BookingsService } from '../../../src/modules/bookings/bookings.service';
import { BookingsRepo } from '../../../src/modules/bookings/bookings.repo';
import { EventsRepo } from '../../../src/modules/events/events.repo';

jest.mock('../../../src/modules/bookings/bookings.repo');
jest.mock('../../../src/modules/events/events.repo');

const mockedBookings = jest.mocked(BookingsRepo);
const mockedEvents = jest.mocked(EventsRepo);

const DAY = 24 * 60 * 60 * 1000;

const event = {
    id: 1,
    uuid: 'event-uuid-1',
    code: 'EVT-001',
    name: 'Rock Night',
    venue: 'Delhi Arena',
    category: 'CONCERT' as const,
    event_date: new Date(Date.now() + 7 * DAY),
    ticket_price: new Prisma.Decimal(500),
    seats_available: 100,
    created_at: new Date(),
    updated_at: new Date(),
};

const booking = {
    id: 10,
    uuid: 'booking-uuid-1',
    user_id: 1,
    event_id: 1,
    tickets: 2,
    total_price: new Prisma.Decimal(1000),
    status: 'CONFIRMED' as const,
    booked_at: new Date(),
    cancelled_at: null,
};

const bookingWithEvent = { ...booking, event };

beforeEach(() => jest.clearAllMocks());

describe('BookingsService.book', () => {
    it('reserves seats and stores the total price as price x tickets', async () => {
        mockedEvents.findByUuid.mockResolvedValue(event);
        mockedBookings.reserve.mockResolvedValue(booking);

        const result = await BookingsService.book(1, event.uuid, 2);

        const args = mockedBookings.reserve.mock.calls[0][0];
        expect(args).toMatchObject({ userId: 1, eventId: event.id, tickets: 2 });
        expect(args.totalPrice.toNumber()).toBe(1000);
        expect(result).toEqual(booking);
    });

    it('rejects an unknown event with 404', async () => {
        mockedEvents.findByUuid.mockResolvedValue(null);

        await expect(BookingsService.book(1, 'missing', 1)).rejects.toMatchObject({ statusCode: 404 });
        expect(mockedBookings.reserve).not.toHaveBeenCalled();
    });

    it.each([0, -1, 1.5])('rejects %p tickets with 400', async (tickets) => {
        mockedEvents.findByUuid.mockResolvedValue(event);

        await expect(BookingsService.book(1, event.uuid, tickets)).rejects.toMatchObject({
            statusCode: 400,
        });
        expect(mockedBookings.reserve).not.toHaveBeenCalled();
    });

    it('rejects more tickets than the seats available with 400', async () => {
        mockedEvents.findByUuid.mockResolvedValue({ ...event, seats_available: 3 });

        await expect(BookingsService.book(1, event.uuid, 4)).rejects.toMatchObject({ statusCode: 400 });
        expect(mockedBookings.reserve).not.toHaveBeenCalled();
    });

    it('rejects a sold out event with 400', async () => {
        mockedEvents.findByUuid.mockResolvedValue({ ...event, seats_available: 0 });

        await expect(BookingsService.book(1, event.uuid, 1)).rejects.toMatchObject({ statusCode: 400 });
        expect(mockedBookings.reserve).not.toHaveBeenCalled();
    });

    it('rejects an event that has already started with 400', async () => {
        mockedEvents.findByUuid.mockResolvedValue({ ...event, event_date: new Date(Date.now() - DAY) });

        await expect(BookingsService.book(1, event.uuid, 1)).rejects.toMatchObject({ statusCode: 400 });
        expect(mockedBookings.reserve).not.toHaveBeenCalled();
    });

    it('rejects with 409 when the seats were taken by a concurrent booking', async () => {
        mockedEvents.findByUuid.mockResolvedValue(event);
        mockedBookings.reserve.mockResolvedValue(null);

        await expect(BookingsService.book(1, event.uuid, 2)).rejects.toMatchObject({ statusCode: 409 });
    });
});

describe('BookingsService.cancel', () => {
    it('cancels the booking of the logged-in user', async () => {
        const cancelled = { ...booking, status: 'CANCELLED' as const, cancelled_at: new Date() };
        mockedBookings.findByUuid.mockResolvedValue(bookingWithEvent);
        mockedBookings.cancel.mockResolvedValue(cancelled);

        const result = await BookingsService.cancel(1, booking.uuid);

        expect(mockedBookings.cancel).toHaveBeenCalledWith(bookingWithEvent);
        expect(result.status).toBe('CANCELLED');
    });

    it('rejects an unknown booking with 404', async () => {
        mockedBookings.findByUuid.mockResolvedValue(null);

        await expect(BookingsService.cancel(1, 'missing')).rejects.toMatchObject({ statusCode: 404 });
    });

    it('rejects a booking that belongs to another user with 403', async () => {
        mockedBookings.findByUuid.mockResolvedValue(bookingWithEvent);

        await expect(BookingsService.cancel(2, booking.uuid)).rejects.toMatchObject({ statusCode: 403 });
        expect(mockedBookings.cancel).not.toHaveBeenCalled();
    });

    it('rejects an already cancelled booking with 409', async () => {
        mockedBookings.findByUuid.mockResolvedValue({ ...bookingWithEvent, status: 'CANCELLED' });

        await expect(BookingsService.cancel(1, booking.uuid)).rejects.toMatchObject({ statusCode: 409 });
        expect(mockedBookings.cancel).not.toHaveBeenCalled();
    });

    it('rejects cancelling after the event has started with 400', async () => {
        mockedBookings.findByUuid.mockResolvedValue({
            ...bookingWithEvent,
            event: { ...event, event_date: new Date(Date.now() - DAY) },
        });

        await expect(BookingsService.cancel(1, booking.uuid)).rejects.toMatchObject({ statusCode: 400 });
        expect(mockedBookings.cancel).not.toHaveBeenCalled();
    });

    it('rejects with 409 when a concurrent cancel already won', async () => {
        mockedBookings.findByUuid.mockResolvedValue(bookingWithEvent);
        mockedBookings.cancel.mockResolvedValue(null);

        await expect(BookingsService.cancel(1, booking.uuid)).rejects.toMatchObject({ statusCode: 409 });
    });
});

describe('BookingsService.listMine', () => {
    it('returns the bookings of the given user', async () => {
        mockedBookings.findByUser.mockResolvedValue([bookingWithEvent]);

        const result = await BookingsService.listMine(1);

        expect(mockedBookings.findByUser).toHaveBeenCalledWith(1);
        expect(result).toEqual([bookingWithEvent]);
    });
});