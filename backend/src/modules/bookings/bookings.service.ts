import { AppError } from '../../core/errors/AppError';
import { HTTP_STATUS } from '../../shared/constants';
import { EVENTS_CONSTANTS } from '../events/events.constants';
import { EventsRepo } from '../events/events.repo';
import { BOOKINGS_CONSTANTS } from './bookings.constants';
import { BookingsRepo } from './bookings.repo';

const MESSAGES = BOOKINGS_CONSTANTS.MESSAGES;

const hasStarted = (date: Date) => date.getTime() <= Date.now();

export const BookingsService = {
    book: async (userId: number, eventUuid: string, tickets: number) => {
        if (!Number.isInteger(tickets) || tickets < 1) {
            throw new AppError(MESSAGES.INVALID_TICKETS, HTTP_STATUS.BAD_REQUEST);
        }

        const event = await EventsRepo.findByUuid(eventUuid);
        if (!event) {
            throw new AppError(EVENTS_CONSTANTS.MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
        }

        if (hasStarted(event.event_date)) {
            throw new AppError(MESSAGES.EVENT_STARTED, HTTP_STATUS.BAD_REQUEST);
        }

        if (tickets > event.seats_available) {
            throw new AppError(MESSAGES.NOT_ENOUGH_SEATS, HTTP_STATUS.BAD_REQUEST);
        }

        const booking = await BookingsRepo.reserve({
            userId,
            eventId: event.id,
            tickets,
            totalPrice: event.ticket_price.mul(tickets),
        });

        if (!booking) {
            throw new AppError(MESSAGES.SEATS_TAKEN, HTTP_STATUS.CONFLICT);
        }

        return booking;
    },

    cancel: async (userId: number, bookingUuid: string) => {
        const booking = await BookingsRepo.findByUuid(bookingUuid);
        if (!booking) {
            throw new AppError(MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
        }

        if (booking.user_id !== userId) {
            throw new AppError(MESSAGES.NOT_OWNER, HTTP_STATUS.FORBIDDEN);
        }

        if (booking.status === 'CANCELLED') {
            throw new AppError(MESSAGES.ALREADY_CANCELLED, HTTP_STATUS.CONFLICT);
        }

        if (hasStarted(booking.event.event_date)) {
            throw new AppError(MESSAGES.CANNOT_CANCEL_STARTED, HTTP_STATUS.BAD_REQUEST);
        }

        const cancelled = await BookingsRepo.cancel(booking);
        if (!cancelled) {
            throw new AppError(MESSAGES.CANCEL_CONFLICT, HTTP_STATUS.CONFLICT);
        }

        return cancelled;
    },

    listMine: (userId: number) => BookingsRepo.findByUser(userId),
};