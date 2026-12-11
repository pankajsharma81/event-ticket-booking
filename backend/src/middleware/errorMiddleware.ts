import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { AppError } from '../core/errors/AppError';
import { HTTP_STATUS, RESPONSE_MESSAGES } from '../shared/constants';
import { sendError } from '../shared/utils/apiResponse';

export const errorMiddleware = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError) {
        return sendError(res, err.message, err.statusCode, err.details);
    }

    if (err instanceof ZodError) {
        const issues = err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
        return sendError(res, RESPONSE_MESSAGES.VALIDATION_ERROR, HTTP_STATUS.BAD_REQUEST, issues);
    }

    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        return sendError(res, 'Resource already exists', HTTP_STATUS.CONFLICT, err.meta);
    }

    if (err instanceof jwt.JsonWebTokenError) {
        return sendError(res, RESPONSE_MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
    }

    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003') {
        return sendError(res, 'This record is referenced by other records and cannot be deleted', HTTP_STATUS.CONFLICT);
    }

    console.error(err);
    return sendError(res, RESPONSE_MESSAGES.SERVER_ERROR, HTTP_STATUS.INTERNAL_SERVER_ERROR);
};