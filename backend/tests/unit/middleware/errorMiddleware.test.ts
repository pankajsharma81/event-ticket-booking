import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { errorMiddleware } from '../../../src/middleware/errorMiddleware';
import { AppError } from '../../../src/core/errors/AppError';

const buildRes = () => {
    const res = { status: jest.fn(), json: jest.fn() };
    res.status.mockReturnValue(res);
    return res;
};

const run = (err: unknown) => {
    const res = buildRes();
    errorMiddleware(err, {} as Request, res as unknown as Response, jest.fn());
    return res;
};

const prismaError = (code: string) =>
    new Prisma.PrismaClientKnownRequestError('db error', { code, clientVersion: 'test' });

describe('errorMiddleware', () => {
    it('maps an AppError to its own status code and message', () => {
        const res = run(new AppError('Nope', 418));

        expect(res.status).toHaveBeenCalledWith(418);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false, message: 'Nope' }));
    });

    it('maps a ZodError to 400 with the list of issues', () => {
        const zodError = z.object({ name: z.string() }).safeParse({}).error!;
        const res = run(zodError);

        expect(res.status).toHaveBeenCalledWith(400);
        const body = res.json.mock.calls[0][0];
        expect(body.error[0]).toMatchObject({ path: 'name' });
    });

    it('maps a unique constraint violation to 409', () => {
        const res = run(prismaError('P2002'));
        expect(res.status).toHaveBeenCalledWith(409);
    });

    it('maps a foreign key violation to 409', () => {
        const res = run(prismaError('P2003'));
        expect(res.status).toHaveBeenCalledWith(409);
    });

    it('maps a JWT error to 401', () => {
        const res = run(new jwt.JsonWebTokenError('bad token'));
        expect(res.status).toHaveBeenCalledWith(401);
    });

    it('maps an unknown error to 500 without leaking details', () => {
        const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
        const res = run(new Error('secret internal detail'));

        expect(res.status).toHaveBeenCalledWith(500);
        expect(JSON.stringify(res.json.mock.calls[0][0])).not.toContain('secret internal detail');
        spy.mockRestore();
    });
});