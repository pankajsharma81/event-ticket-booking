import { Prisma } from '@prisma/client';
import { SearchEventsFilters } from './events.interface';

export const buildEventWhere = (
    filters: SearchEventsFilters,
    now: Date = new Date(),
): Prisma.eventsWhereInput => {
    const where: Prisma.eventsWhereInput = {};

    const dateRange: Prisma.DateTimeFilter = {
        gte: filters.from && filters.from > now ? filters.from : now,
    };
    if (filters.to) {
        dateRange.lte = filters.to;
    }
    where.event_date = dateRange;

    if (filters.name) {
        where.name = { contains: filters.name, mode: 'insensitive' };
    }

    if (filters.venue) {
        where.venue = { contains: filters.venue, mode: 'insensitive' };
    }

    if (filters.category) {
        where.category = filters.category;
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
        where.ticket_price = {
            ...(filters.minPrice !== undefined && { gte: filters.minPrice }),
            ...(filters.maxPrice !== undefined && { lte: filters.maxPrice }),
        };
    }

    return where;
};