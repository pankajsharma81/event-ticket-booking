import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const main = async () => {
    const email = process.env.ADMIN_EMAIL ?? 'admin@example.com';
    const password = process.env.ADMIN_PASSWORD ?? 'Admin@123';
    const hash = await bcrypt.hash(password, 10);

    await prisma.users.upsert({
        where: { email },
        update: { role: 'ADMIN' },
        create: { name: 'Admin', email, password: hash, role: 'ADMIN' },
    });

    console.log(`Admin ready: ${email}`);
};

main()
    .catch((err) => {
        console.error(err);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());