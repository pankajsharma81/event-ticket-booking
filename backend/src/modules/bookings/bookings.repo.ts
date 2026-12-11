import { bookings } from '@prisma/client';
import prisma from '../../config/prismaClient';
import { CancellableBooking, ReserveData } from './bookings.interface';

export const BookingsRepo = {
    reserve: (data: ReserveData): Promise<bookings | null> => {
        return prisma.$transaction(async (tx) => {
            const updated = await tx.events.updateMany({
                where: { id: data.eventId, seats_available: { gte: data.tickets } },
                data: { seats_available: { decrement: data.tickets } },
            });

            if (updated.count === 0) {
                return null;
            }

            return tx.bookings.create({
                data: {
                    user_id: data.userId,
                    event_id: data.eventId,
                    tickets: data.tickets,
                    total_price: data.totalPrice,
                },
            });
        });
    },

    findByUuid: (uuid: string) => {
        return prisma.bookings.findUnique({ where: { uuid }, include: { event: true } });
    },

    findByUser: (userId: number) => {
        return prisma.bookings.findMany({
            where: { user_id: userId },
            include: { event: true },
            orderBy: { booked_at: 'desc' },
        });
    },

    cancel: (booking: CancellableBooking): Promise<bookings | null> => {
        return prisma.$transaction(async (tx) => {
            const updated = await tx.bookings.updateMany({
                where: { id: booking.id, status: 'CONFIRMED' },
                data: { status: 'CANCELLED', cancelled_at: new Date() },
            });

            if (updated.count === 0) {
                return null;
            }

            await tx.events.update({
                where: { id: booking.event_id },
                data: { seats_available: { increment: booking.tickets } },
            });

            return tx.bookings.findUniqueOrThrow({ where: { id: booking.id } });
        });
    },
};