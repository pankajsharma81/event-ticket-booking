import 'dotenv/config';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = (process.env.DATABASE_URL ?? '').replace('/ticket_booking?', '/ticket_booking_test?');
process.env.JWT_SECRET = 'test_secret_at_least_16_chars';
process.env.SALT_ROUNDS = '4';