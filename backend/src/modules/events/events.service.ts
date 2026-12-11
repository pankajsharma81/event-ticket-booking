import { AppError } from '../../core/errors/AppError';
import { HTTP_STATUS } from '../../shared/constants';
import { EVENTS_CONSTANTS } from './events.constants';
import { CreateEventData, SearchEventsFilters, UpdateEventData } from './events.interface';
import { EventsRepo } from './events.repo';
import { hasStarted } from '../../shared/utils/dateTime';

const assertFutureDate = (date: Date) => {
    if (hasStarted(date)) {
        throw new AppError(EVENTS_CONSTANTS.MESSAGES.PAST_DATE, HTTP_STATUS.BAD_REQUEST);
    }
};

export const EventsService = {
    create: async (payload: CreateEventData) => {
        assertFutureDate(payload.event_date);

        const existing = await EventsRepo.findByCode(payload.code);
        if (existing) {
            throw new AppError(EVENTS_CONSTANTS.MESSAGES.CODE_EXISTS, HTTP_STATUS.CONFLICT);
        }

        return EventsRepo.create(payload);
    },

    update: async (uuid: string, payload: UpdateEventData) => {
        const event = await EventsRepo.findByUuid(uuid);
        if (!event) {
            throw new AppError(EVENTS_CONSTANTS.MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
        }

        if (payload.event_date) {
            assertFutureDate(payload.event_date);
        }

        if (payload.code && payload.code !== event.code) {
            const existing = await EventsRepo.findByCode(payload.code);
            if (existing) {
                throw new AppError(EVENTS_CONSTANTS.MESSAGES.CODE_EXISTS, HTTP_STATUS.CONFLICT);
            }
        }

        return EventsRepo.update(uuid, payload);
    },

    addSeats: async (uuid: string, seats: number) => {
        if (!Number.isInteger(seats) || seats < 1) {
            throw new AppError(EVENTS_CONSTANTS.MESSAGES.INVALID_SEATS, HTTP_STATUS.BAD_REQUEST);
        }

        const event = await EventsRepo.findByUuid(uuid);
        if (!event) {
            throw new AppError(EVENTS_CONSTANTS.MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
        }

        return EventsRepo.addSeats(uuid, seats);
    },

    remove: async (uuid: string) => {
        const event = await EventsRepo.findByUuid(uuid);
        if (!event) {
            throw new AppError(EVENTS_CONSTANTS.MESSAGES.NOT_FOUND, HTTP_STATUS.NOT_FOUND);
        }

        await EventsRepo.delete(uuid);
    },

    list: () => EventsRepo.findMany({}),

    search: (filters: SearchEventsFilters) => EventsRepo.findMany(filters),
};