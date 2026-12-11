import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import { authenticate, requireRole } from '../../../src/middleware/authMiddleware';
import { AppError } from '../../../src/core/errors/AppError';
import { env } from '../../../src/config/env';

const buildReq = (authorization?: string) => ({ headers: { authorization } }) as unknown as Request;
const buildRes = (user?: object) => ({ locals: user ? { user } : {} }) as unknown as Response;
const signToken = (role: 'ADMIN' | 'USER') =>
    jwt.sign({ sub: 'uuid-1', id: 1, role }, env.JWT_SECRET, { expiresIn: '1h' });

describe('authenticate', () => {
    it('rejects a request without Authorization header with 401', () => {
        const next = jest.fn();
        authenticate(buildReq(), buildRes(), next);
        expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
        expect(next.mock.calls[0][0].statusCode).toBe(401);
    });

    it('rejects a header that is not a Bearer token with 401', () => {
        const next = jest.fn();
        authenticate(buildReq('Token abc'), buildRes(), next);
        expect(next.mock.calls[0][0].statusCode).toBe(401);
    });

    it('rejects an invalid token with 401', () => {
        const next = jest.fn();
        authenticate(buildReq('Bearer not-a-real-token'), buildRes(), next);
        expect(next.mock.calls[0][0].statusCode).toBe(401);
    });

    it('rejects an expired token with 401', () => {
        const expired = jwt.sign({ sub: 'uuid-1', id: 1, role: 'USER' }, env.JWT_SECRET, { expiresIn: -10 });
        const next = jest.fn();
        authenticate(buildReq(`Bearer ${expired}`), buildRes(), next);
        expect(next.mock.calls[0][0].statusCode).toBe(401);
    });

    it('stores the user on res.locals and continues for a valid token', () => {
        const res = buildRes();
        const next = jest.fn();
        authenticate(buildReq(`Bearer ${signToken('USER')}`), res, next);
        expect(next).toHaveBeenCalledWith();
        expect(res.locals.user).toEqual({ id: 1, uuid: 'uuid-1', role: 'USER' });
    });
});

describe('requireRole', () => {
    it('rejects when there is no authenticated user with 401', () => {
        const next = jest.fn();
        requireRole('ADMIN')(buildReq(), buildRes(), next);
        expect(next.mock.calls[0][0].statusCode).toBe(401);
    });

    it('rejects a user without the required role with 403', () => {
        const next = jest.fn();
        requireRole('ADMIN')(buildReq(), buildRes({ id: 1, uuid: 'u', role: 'USER' }), next);
        expect(next.mock.calls[0][0].statusCode).toBe(403);
    });

    it('allows a user with the required role', () => {
        const next = jest.fn();
        requireRole('ADMIN')(buildReq(), buildRes({ id: 2, uuid: 'a', role: 'ADMIN' }), next);
        expect(next).toHaveBeenCalledWith();
    });
});