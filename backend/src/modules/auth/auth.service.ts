import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../core/errors/AppError';
import { HTTP_STATUS } from '../../shared/constants';
import { AUTH_CONSTANTS } from './auth.constants';
import { AuthRepo } from './auth.repo';
import { AuthUser, LoginPayload, RegisterPayload, TokenPayload } from './auth.interface';

const generateToken = (user: AuthUser): string => {
    const payload: TokenPayload = { sub: user.uuid, id: user.id, role: user.role };
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });
};

export const AuthService = {
    register: async (payload: RegisterPayload) => {
        const existing = await AuthRepo.findByEmail(payload.email);
        if (existing) {
            throw new AppError(AUTH_CONSTANTS.MESSAGES.EMAIL_EXISTS, HTTP_STATUS.CONFLICT);
        }

        const password = await bcrypt.hash(payload.password, env.SALT_ROUNDS);
        const user = await AuthRepo.create({ ...payload, password, role: 'USER' });

        return { user, token: generateToken(user) };
    },

    login: async ({ email, password }: LoginPayload) => {
        const found = await AuthRepo.findByEmail(email);
        const isValid = found ? await bcrypt.compare(password, found.password) : false;

        if (!found || !isValid) {
            throw new AppError(AUTH_CONSTANTS.MESSAGES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
        }

        const { password: _password, ...user } = found;
        return { user, token: generateToken(user) };
    },
};