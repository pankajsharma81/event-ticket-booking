import { Response } from 'express';
import { HTTP_STATUS, RESPONSE_MESSAGES } from '../constants';

export const sendSuccess = <T>(
    res: Response,
    data: T,
    message: string = RESPONSE_MESSAGES.SUCCESS,
    statusCode: number = HTTP_STATUS.OK,
) => {
    return res.status(statusCode).json({ success: true, message, data });
};

export const sendError = (
    res: Response,
    message: string = RESPONSE_MESSAGES.SERVER_ERROR,
    statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR,
    error?: unknown,
) => {
    return res.status(statusCode).json({ success: false, message, error });
};