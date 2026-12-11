import bcrypt from 'bcrypt';
import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/config/prismaClient';

const admin = { name: 'Events Admin', email: 'events-admin@example.com', password: 'Secret123' };
const member = { name: 'Events User', email: 'events-user@example.com', password: 'Secret123' };

const futureDate = () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastDate = () => new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

const eventBody = {
    code: 'itest-001',
    name: 'Integration Rock Night',
    venue: 'Test Arena',
    category: 'CONCERT',
    event_date: futureDate(),
    ticket_price: 500,
    seats_available: 100,
};

let adminToken = '';
let userToken = '';
let eventUuid = '';

const cleanup = async () => {
    await prisma.events.deleteMany({ where: { code: { startsWith: 'ITEST-' } } });
    await prisma.users.deleteMany({ where: { email: { in: [admin.email, member.email] } } });
};

beforeAll(async () => {
    await cleanup();

    await prisma.users.create({
        data: {
            name: admin.name,
            email: admin.email,
            password: await bcrypt.hash(admin.password, 4),
            role: 'ADMIN',
        },
    });

    const adminLogin = await request(app)
        .post('/api/auth/login')
        .send({ email: admin.email, password: admin.password });
    adminToken = adminLogin.body.data.token;

    const userRegister = await request(app).post('/api/auth/register').send(member);
    userToken = userRegister.body.data.token;
});

afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
});

const asAdmin = (req: request.Test) => req.set('Authorization', `Bearer ${adminToken}`);
const asUser = (req: request.Test) => req.set('Authorization', `Bearer ${userToken}`);

describe('Events authorization', () => {
    it('rejects listing without a token with 401', async () => {
        const res = await request(app).get('/api/events');
        expect(res.status).toBe(401);
    });

    it('rejects event creation by a normal user with 403', async () => {
        const res = await asUser(request(app).post('/api/events')).send(eventBody);
        expect(res.status).toBe(403);
    });
});

describe('POST /api/events', () => {
    it('creates an event as admin and uppercases the code', async () => {
        const res = await asAdmin(request(app).post('/api/events')).send(eventBody);

        expect(res.status).toBe(201);
        expect(res.body.data.code).toBe('ITEST-001');
        expect(res.body.data.seats_available).toBe(100);
        eventUuid = res.body.data.uuid;
    });

    it('rejects a duplicate code with 409', async () => {
        const res = await asAdmin(request(app).post('/api/events')).send(eventBody);
        expect(res.status).toBe(409);
    });

    it('rejects an invalid body with 400', async () => {
        const res = await asAdmin(request(app).post('/api/events')).send({ ...eventBody, ticket_price: 0 });
        expect(res.status).toBe(400);
    });

    it('rejects a past event date with 400', async () => {
        const res = await asAdmin(request(app).post('/api/events')).send({
            ...eventBody,
            code: 'itest-002',
            event_date: pastDate(),
        });
        expect(res.status).toBe(400);
    });
});

describe('GET /api/events', () => {
    it('lists upcoming events for a logged-in user', async () => {
        const res = await asUser(request(app).get('/api/events'));

        expect(res.status).toBe(200);
        const codes = res.body.data.map((e: { code: string }) => e.code);
        expect(codes).toContain('ITEST-001');
    });
});

describe('GET /api/events/search', () => {
    it('finds an event by name', async () => {
        const res = await asUser(request(app).get('/api/events/search').query({ name: 'integration rock' }));

        expect(res.status).toBe(200);
        expect(res.body.data.map((e: { code: string }) => e.code)).toContain('ITEST-001');
    });

    it('excludes the event when the category does not match', async () => {
        const res = await asUser(
            request(app).get('/api/events/search').query({ name: 'integration rock', category: 'sports' }),
        );

        expect(res.status).toBe(200);
        expect(res.body.data).toHaveLength(0);
    });

    it('filters by price range', async () => {
        const res = await asUser(
            request(app).get('/api/events/search').query({ name: 'integration rock', minPrice: 600 }),
        );

        expect(res.body.data).toHaveLength(0);
    });

    it('rejects an invalid query with 400', async () => {
        const res = await asUser(request(app).get('/api/events/search').query({ category: 'party' }));
        expect(res.status).toBe(400);
    });
});

describe('PUT /api/events/:id', () => {
    it('updates an event as admin', async () => {
        const res = await asAdmin(request(app).put(`/api/events/${eventUuid}`)).send({ name: 'Renamed Night' });

        expect(res.status).toBe(200);
        expect(res.body.data.name).toBe('Renamed Night');
    });

    it('rejects a code that already belongs to another event with 409', async () => {
        await asAdmin(request(app).post('/api/events')).send({ ...eventBody, code: 'itest-003' });

        const res = await asAdmin(request(app).put(`/api/events/${eventUuid}`)).send({ code: 'itest-003' });
        expect(res.status).toBe(409);
    });

    it('returns 404 for an unknown event', async () => {
        const res = await asAdmin(request(app).put('/api/events/unknown-id')).send({ name: 'X Event' });
        expect(res.status).toBe(404);
    });

    it('rejects an update by a normal user with 403', async () => {
        const res = await asUser(request(app).put(`/api/events/${eventUuid}`)).send({ name: 'Hacked' });
        expect(res.status).toBe(403);
    });
});

describe('DELETE /api/events/:id', () => {
    it('rejects deletion by a normal user with 403', async () => {
        const res = await asUser(request(app).delete(`/api/events/${eventUuid}`));
        expect(res.status).toBe(403);
    });

    it('deletes an event as admin', async () => {
        const res = await asAdmin(request(app).delete(`/api/events/${eventUuid}`));
        expect(res.status).toBe(200);
    });

    it('returns 404 when the event is already deleted', async () => {
        const res = await asAdmin(request(app).delete(`/api/events/${eventUuid}`));
        expect(res.status).toBe(404);
    });
});