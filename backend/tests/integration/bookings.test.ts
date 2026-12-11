import bcrypt from 'bcrypt';
import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/config/prismaClient';

const DAY = 24 * 60 * 60 * 1000;
const password = 'Secret123';

const emails = {
    admin: 'bookings-admin@example.com',
    userOne: 'bookings-user1@example.com',
    userTwo: 'bookings-user2@example.com',
};

const tokens = { admin: '', userOne: '', userTwo: '' };
let eventUuid = '';
let pastEventUuid = '';
let pastEventId = 0;
let userOneId = 0;
let firstBookingUuid = '';

const withToken = (token: string, req: request.Test) => req.set('Authorization', `Bearer ${token}`);

const seatsOf = async (uuid: string) => {
    const event = await prisma.events.findUniqueOrThrow({ where: { uuid } });
    return event.seats_available;
};

const registerUser = async (email: string, name: string) => {
    const res = await request(app).post('/api/auth/register').send({ name, email, password });
    return res.body.data.token as string;
};

const cleanup = async () => {
    const users = await prisma.users.findMany({
        where: { email: { in: Object.values(emails) } },
        select: { id: true },
    });
    const ids = users.map((u) => u.id);

    await prisma.bookings.deleteMany({ where: { user_id: { in: ids } } });
    await prisma.events.deleteMany({ where: { code: { startsWith: 'BTEST-' } } });
    await prisma.users.deleteMany({ where: { id: { in: ids } } });
};

beforeAll(async () => {
    await cleanup();

    await prisma.users.create({
        data: {
            name: 'Bookings Admin',
            email: emails.admin,
            password: await bcrypt.hash(password, 4),
            role: 'ADMIN',
        },
    });

    const adminLogin = await request(app).post('/api/auth/login').send({ email: emails.admin, password });
    tokens.admin = adminLogin.body.data.token;
    tokens.userOne = await registerUser(emails.userOne, 'Bookings One');
    tokens.userTwo = await registerUser(emails.userTwo, 'Bookings Two');

    userOneId = (await prisma.users.findUniqueOrThrow({ where: { email: emails.userOne } })).id;

    const created = await withToken(tokens.admin, request(app).post('/api/events')).send({
        code: 'btest-001',
        name: 'Booking Test Night',
        venue: 'Test Arena',
        category: 'CONCERT',
        event_date: new Date(Date.now() + 7 * DAY).toISOString(),
        ticket_price: 500,
        seats_available: 5,
    });
    eventUuid = created.body.data.uuid;

    const past = await prisma.events.create({
        data: {
            code: 'BTEST-PAST',
            name: 'Past Event',
            venue: 'Old Hall',
            category: 'THEATRE',
            event_date: new Date(Date.now() - DAY),
            ticket_price: 500,
            seats_available: 10,
        },
    });
    pastEventUuid = past.uuid;
    pastEventId = past.id;
});

afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
});

describe('POST /api/events/:id/book', () => {
    it('rejects a request without a token with 401', async () => {
        const res = await request(app).post(`/api/events/${eventUuid}/book`).send({ tickets: 1 });
        expect(res.status).toBe(401);
    });

    it('books tickets, stores price x tickets and decreases the seats', async () => {
        const res = await withToken(tokens.userOne, request(app).post(`/api/events/${eventUuid}/book`)).send({
            tickets: 2,
        });

        expect(res.status).toBe(201);
        expect(res.body.data.status).toBe('CONFIRMED');
        expect(res.body.data.tickets).toBe(2);
        expect(Number(res.body.data.total_price)).toBe(1000);
        expect(await seatsOf(eventUuid)).toBe(3);
        firstBookingUuid = res.body.data.uuid;
    });

    it.each([0, -1, 1.5, '2'])('rejects %p tickets with 400 and keeps the seats unchanged', async (tickets) => {
        const res = await withToken(tokens.userOne, request(app).post(`/api/events/${eventUuid}/book`)).send({
            tickets,
        });

        expect(res.status).toBe(400);
        expect(await seatsOf(eventUuid)).toBe(3);
    });

    it('rejects a missing tickets field with 400', async () => {
        const res = await withToken(tokens.userOne, request(app).post(`/api/events/${eventUuid}/book`)).send({});
        expect(res.status).toBe(400);
    });

    it('rejects more tickets than the seats available with 400', async () => {
        const res = await withToken(tokens.userOne, request(app).post(`/api/events/${eventUuid}/book`)).send({
            tickets: 4,
        });

        expect(res.status).toBe(400);
        expect(await seatsOf(eventUuid)).toBe(3);
    });

    it('returns 404 for an unknown event', async () => {
        const res = await withToken(tokens.userOne, request(app).post('/api/events/unknown-id/book')).send({
            tickets: 1,
        });
        expect(res.status).toBe(404);
    });

    it('rejects an event that has already started with 400', async () => {
        const res = await withToken(tokens.userOne, request(app).post(`/api/events/${pastEventUuid}/book`)).send({
            tickets: 1,
        });

        expect(res.status).toBe(400);
        expect(await seatsOf(pastEventUuid)).toBe(10);
    });

    it('books the last seats and then rejects a sold out event with 400', async () => {
        const last = await withToken(tokens.userTwo, request(app).post(`/api/events/${eventUuid}/book`)).send({
            tickets: 3,
        });
        expect(last.status).toBe(201);
        expect(await seatsOf(eventUuid)).toBe(0);

        const soldOut = await withToken(tokens.userTwo, request(app).post(`/api/events/${eventUuid}/book`)).send({
            tickets: 1,
        });
        expect(soldOut.status).toBe(400);
    });
});

describe('GET /api/bookings/me', () => {
    it('rejects a request without a token with 401', async () => {
        const res = await request(app).get('/api/bookings/me');
        expect(res.status).toBe(401);
    });

    it('returns only the bookings of the logged-in user with the event details', async () => {
        const res = await withToken(tokens.userOne, request(app).get('/api/bookings/me'));

        expect(res.status).toBe(200);
        expect(res.body.data).toHaveLength(1);
        expect(res.body.data[0].uuid).toBe(firstBookingUuid);
        expect(res.body.data[0].event.code).toBe('BTEST-001');
    });
});

describe('POST /api/bookings/:id/cancel', () => {
    it('rejects a request without a token with 401', async () => {
        const res = await request(app).post(`/api/bookings/${firstBookingUuid}/cancel`);
        expect(res.status).toBe(401);
    });

    it('rejects a booking that belongs to another user with 403', async () => {
        const res = await withToken(tokens.userTwo, request(app).post(`/api/bookings/${firstBookingUuid}/cancel`));

        expect(res.status).toBe(403);
        expect(await seatsOf(eventUuid)).toBe(0);
    });

    it('returns 404 for an unknown booking', async () => {
        const res = await withToken(tokens.userOne, request(app).post('/api/bookings/unknown-id/cancel'));
        expect(res.status).toBe(404);
    });

    it('cancels the booking and returns its tickets to the seats available', async () => {
        const res = await withToken(tokens.userOne, request(app).post(`/api/bookings/${firstBookingUuid}/cancel`));

        expect(res.status).toBe(200);
        expect(res.body.data.status).toBe('CANCELLED');
        expect(await seatsOf(eventUuid)).toBe(2);
    });

    it('rejects cancelling the same booking twice with 409', async () => {
        const res = await withToken(tokens.userOne, request(app).post(`/api/bookings/${firstBookingUuid}/cancel`));

        expect(res.status).toBe(409);
        expect(await seatsOf(eventUuid)).toBe(2);
    });

    it('rejects cancelling a booking after the event has started with 400', async () => {
        const booking = await prisma.bookings.create({
            data: { user_id: userOneId, event_id: pastEventId, tickets: 1, total_price: 500 },
        });

        const res = await withToken(tokens.userOne, request(app).post(`/api/bookings/${booking.uuid}/cancel`));

        expect(res.status).toBe(400);
        expect(await seatsOf(pastEventUuid)).toBe(10);
    });
});

describe('POST /api/events/:id/add-seats', () => {
    it('rejects a normal user with 403', async () => {
        const res = await withToken(tokens.userOne, request(app).post(`/api/events/${eventUuid}/add-seats`)).send({
            seats: 10,
        });
        expect(res.status).toBe(403);
    });

    it('adds seats as admin', async () => {
        const res = await withToken(tokens.admin, request(app).post(`/api/events/${eventUuid}/add-seats`)).send({
            seats: 10,
        });

        expect(res.status).toBe(200);
        expect(res.body.data.seats_available).toBe(12);
    });

    it.each([0, -5, 1.5])('rejects %p seats with 400', async (seats) => {
        const res = await withToken(tokens.admin, request(app).post(`/api/events/${eventUuid}/add-seats`)).send({
            seats,
        });
        expect(res.status).toBe(400);
    });

    it('returns 404 for an unknown event', async () => {
        const res = await withToken(tokens.admin, request(app).post('/api/events/unknown-id/add-seats')).send({
            seats: 10,
        });
        expect(res.status).toBe(404);
    });
});

describe('Concurrent bookings', () => {
    it('lets only one of two simultaneous requests take the last seat', async () => {
        const race = await prisma.events.create({
            data: {
                code: 'BTEST-RACE',
                name: 'Race Event',
                venue: 'Race Hall',
                category: 'SPORTS',
                event_date: new Date(Date.now() + 7 * DAY),
                ticket_price: 100,
                seats_available: 1,
            },
        });

        const [first, second] = await Promise.all([
            withToken(tokens.userOne, request(app).post(`/api/events/${race.uuid}/book`)).send({ tickets: 1 }),
            withToken(tokens.userTwo, request(app).post(`/api/events/${race.uuid}/book`)).send({ tickets: 1 }),
        ]);

        const statuses = [first.status, second.status].sort();
        expect(statuses[0]).toBe(201);
        expect([400, 409]).toContain(statuses[1]);
        expect(await seatsOf(race.uuid)).toBe(0);
        expect(await prisma.bookings.count({ where: { event_id: race.id } })).toBe(1);
    });
});

describe('DELETE /api/events/:id with bookings', () => {
    it('rejects deleting an event that has bookings with 409', async () => {
        const res = await withToken(tokens.admin, request(app).delete(`/api/events/${eventUuid}`));
        expect(res.status).toBe(409);
    });
});