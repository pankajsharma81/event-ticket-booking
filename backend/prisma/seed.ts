import 'dotenv/config';
import bcrypt from 'bcrypt';
import { EventCategory, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DAY = 24 * 60 * 60 * 1000;

const sampleEvents: {
    code: string;
    name: string;
    venue: string;
    category: EventCategory;
    inDays: number;
    price: number;
    seats: number;
}[] = [
    { code: 'CON-001', name: 'Rock Revival Live', venue: 'JLN Stadium, Delhi', category: 'CONCERT', inDays: 14, price: 1500, seats: 200 },
    { code: 'CON-002', name: 'Sufi Nights', venue: 'Kamani Auditorium, Delhi', category: 'CONCERT', inDays: 30, price: 2500, seats: 120 },
    { code: 'CNF-001', name: 'DevSummit India', venue: 'Pragati Maidan, Delhi', category: 'CONFERENCE', inDays: 21, price: 3000, seats: 300 },
    { code: 'SPT-001', name: 'Premier Cricket Final', venue: 'Arun Jaitley Stadium, Delhi', category: 'SPORTS', inDays: 10, price: 800, seats: 500 },
    { code: 'THR-001', name: 'Hamlet - A Stage Play', venue: 'Shri Ram Centre, Delhi', category: 'THEATRE', inDays: 7, price: 600, seats: 80 },
    { code: 'THR-002', name: 'Comedy Gala', venue: 'Siri Fort Auditorium, Delhi', category: 'THEATRE', inDays: 3, price: 400, seats: 0 },
];

const main = async () => {
    const email = process.env.ADMIN_EMAIL ?? 'admin@example.com';
    const password = process.env.ADMIN_PASSWORD ?? 'Admin@123';
    const hash = await bcrypt.hash(password, 10);

    await prisma.users.upsert({
        where: { email },
        update: { role: 'ADMIN' },
        create: { name: 'Admin', email, password: hash, role: 'ADMIN' },
    });

    for (const e of sampleEvents) {
        await prisma.events.upsert({
            where: { code: e.code },
            update: {},
            create: {
                code: e.code,
                name: e.name,
                venue: e.venue,
                category: e.category,
                event_date: new Date(Date.now() + e.inDays * DAY),
                ticket_price: e.price,
                seats_available: e.seats,
            },
        });
    }

    console.log(`Admin ready: ${email}. Sample events seeded.`);
};

main()
    .catch((err) => {
        console.error(err);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());