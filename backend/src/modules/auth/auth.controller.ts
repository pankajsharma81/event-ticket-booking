import { asyncWrapper } from '../../shared/utils/asyncWrapper';
import { sendSuccess } from '../../shared/utils/apiResponse';
import { HTTP_STATUS } from '../../shared/constants';
import { AUTH_CONSTANTS } from './auth.constants';
import { loginSchema, registerSchema } from './auth.schema';
import { AuthService } from './auth.service';

export const AuthController = {
    register: asyncWrapper(async (req, res) => {
        const payload = registerSchema.parse(req.body);
        const result = await AuthService.register(payload);
        sendSuccess(res, result, AUTH_CONSTANTS.MESSAGES.REGISTERED, HTTP_STATUS.CREATED);
    }),

    login: asyncWrapper(async (req, res) => {
        const payload = loginSchema.parse(req.body);
        const result = await AuthService.login(payload);
        sendSuccess(res, result, AUTH_CONSTANTS.MESSAGES.LOGGED_IN);
    }),
};