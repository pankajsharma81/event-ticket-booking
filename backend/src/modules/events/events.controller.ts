import { HTTP_STATUS } from '../../shared/constants';
import { sendSuccess } from '../../shared/utils/apiResponse';
import { asyncWrapper } from '../../shared/utils/asyncWrapper';
import { EVENTS_CONSTANTS } from './events.constants';
import { addSeatsSchema, createEventSchema, searchEventsSchema, updateEventSchema } from './events.schema';
import { EventsService } from './events.service';

export const EventsController = {
    create: asyncWrapper(async (req, res) => {
        const payload = createEventSchema.parse(req.body);
        const event = await EventsService.create(payload);
        sendSuccess(res, event, EVENTS_CONSTANTS.MESSAGES.CREATED, HTTP_STATUS.CREATED);
    }),

    list: asyncWrapper(async (_req, res) => {
        const events = await EventsService.list();
        sendSuccess(res, events, EVENTS_CONSTANTS.MESSAGES.FETCHED);
    }),

    search: asyncWrapper(async (req, res) => {
        const filters = searchEventsSchema.parse(req.query);
        const events = await EventsService.search(filters);
        sendSuccess(res, events, EVENTS_CONSTANTS.MESSAGES.FETCHED);
    }),

    update: asyncWrapper(async (req, res) => {
        const payload = updateEventSchema.parse(req.body);
        const event = await EventsService.update(String(req.params.id), payload);
        sendSuccess(res, event, EVENTS_CONSTANTS.MESSAGES.UPDATED);
    }),

    addSeats: asyncWrapper(async (req, res) => {
        const { seats } = addSeatsSchema.parse(req.body);
        const event = await EventsService.addSeats(String(req.params.id), seats);
        sendSuccess(res, event, EVENTS_CONSTANTS.MESSAGES.SEATS_ADDED);
    }),

    remove: asyncWrapper(async (req, res) => {
        await EventsService.remove(String(req.params.id));
        sendSuccess(res, null, EVENTS_CONSTANTS.MESSAGES.DELETED);
    }),
};