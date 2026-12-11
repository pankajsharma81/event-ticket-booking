import { Prisma } from '@prisma/client';

export interface ReserveData {
    userId: number;
    eventId: number;
    tickets: number;
    totalPrice: Prisma.Decimal;
}

export interface CancellableBooking {
    id: number;
    event_id: number;
    tickets: number;
}