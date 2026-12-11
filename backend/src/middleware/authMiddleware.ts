import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../core/errors/AppError';
import { HTTP_STATUS, RESPONSE_MESSAGES } from '../shared/constants';
import { AuthContext, TokenPayload, UserRole } from '../modules/auth/auth.interface';

const unauthorized = () => new AppError(RESPONSE_MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        return next(unauthorized());
    }

    try {
        const decoded = jwt.verify(header.slice(7), env.JWT_SECRET) as unknown as TokenPayload;
        res.locals.user = { id: decoded.id, uuid: decoded.sub, role: decoded.role } satisfies AuthContext;
        next();
    } catch {
        next(unauthorized());
    }
};

export const requireRole = (...roles: UserRole[]) => {
    return (_req: Request, res: Response, next: NextFunction) => {
        const user = res.locals.user as AuthContext | undefined;

        if (!user) {
            return next(unauthorized());
        }

        if (!roles.includes(user.role)) {
            return next(new AppError(RESPONSE_MESSAGES.FORBIDDEN, HTTP_STATUS.FORBIDDEN));
        }

        next();
    };
};

export const getAuthUser = (res: Response): AuthContext => res.locals.user as AuthContext;