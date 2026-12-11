import prisma from '../../config/prismaClient';
import { CreateEventData, SearchEventsFilters, UpdateEventData } from './events.interface';
import { buildEventWhere } from './events.query';

export const EventsRepo = {
    findByCode: (code: string) => prisma.events.findUnique({ where: { code } }),

    findByUuid: (uuid: string) => prisma.events.findUnique({ where: { uuid } }),

    findMany: (filters: SearchEventsFilters) =>
        prisma.events.findMany({
            where: buildEventWhere(filters),
            orderBy: { event_date: 'asc' },
        }),

    create: (data: CreateEventData) => prisma.events.create({ data }),

    update: (uuid: string, data: UpdateEventData) => prisma.events.update({ where: { uuid }, data }),

    addSeats: (uuid: string, seats: number) =>
        prisma.events.update({
            where: { uuid },
            data: { seats_available: { increment: seats } },
        }),

    delete: (uuid: string) => prisma.events.delete({ where: { uuid } }),
};