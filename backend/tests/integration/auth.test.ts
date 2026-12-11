import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/config/prismaClient';

const user = { name: 'Pankaj', email: 'auth-test@example.com', password: 'Secret123' };

const cleanup = () => prisma.users.deleteMany({ where: { email: user.email } });

beforeAll(cleanup);

afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
});

describe('POST /api/auth/register', () => {
    it('registers a new user and returns a token without the password', async () => {
        const res = await request(app).post('/api/auth/register').send(user);

        expect(res.status).toBe(201);
        expect(res.body.data.token).toEqual(expect.any(String));
        expect(res.body.data.user.email).toBe(user.email);
        expect(res.body.data.user.role).toBe('USER');
        expect(res.body.data.user).not.toHaveProperty('password');
    });

    it('rejects a duplicate email with 409', async () => {
        const res = await request(app).post('/api/auth/register').send(user);
        expect(res.status).toBe(409);
        expect(res.body.success).toBe(false);
    });

    it('rejects an invalid body with 400', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({ name: 'P', email: 'not-an-email', password: 'short' });

        expect(res.status).toBe(400);
        expect(res.body.error.length).toBeGreaterThan(0);
    });
});

describe('POST /api/auth/login', () => {
    it('logs in with valid credentials', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: user.email, password: user.password });

        expect(res.status).toBe(200);
        expect(res.body.data.token).toEqual(expect.any(String));
    });

    it('rejects a wrong password with 401', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({ email: user.email, password: 'WrongPass1' });

        expect(res.status).toBe(401);
    });
});