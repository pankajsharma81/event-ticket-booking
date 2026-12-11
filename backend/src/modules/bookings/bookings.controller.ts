import { getAuthUser } from '../../middleware/authMiddleware';
import { HTTP_STATUS } from '../../shared/constants';
import { sendSuccess } from '../../shared/utils/apiResponse';
import { asyncWrapper } from '../../shared/utils/asyncWrapper';
import { BOOKINGS_CONSTANTS } from './bookings.constants';
import { bookSchema } from './bookings.schema';
import { BookingsService } from './bookings.service';

const MESSAGES = BOOKINGS_CONSTANTS.MESSAGES;

export const BookingsController = {
    book: asyncWrapper(async (req, res) => {
        const { tickets } = bookSchema.parse(req.body);
        const user = getAuthUser(res);
        const booking = await BookingsService.book(user.id, String(req.params.id), tickets);
        sendSuccess(res, booking, MESSAGES.BOOKED, HTTP_STATUS.CREATED);
    }),

    listMine: asyncWrapper(async (_req, res) => {
        const user = getAuthUser(res);
        const bookings = await BookingsService.listMine(user.id);
        sendSuccess(res, bookings, MESSAGES.FETCHED);
    }),

    cancel: asyncWrapper(async (req, res) => {
        const user = getAuthUser(res);
        const booking = await BookingsService.cancel(user.id, String(req.params.id));
        sendSuccess(res, booking, MESSAGES.CANCELLED);
    }),
};