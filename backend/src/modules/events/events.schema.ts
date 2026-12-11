import { z } from 'zod';

const categories = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'] as const;

export const createEventSchema = z.object({
    code: z.string().trim().min(2).max(30).toUpperCase(),
    name: z.string().trim().min(2).max(150),
    venue: z.string().trim().min(2).max(150),
    category: z.enum(categories),
    event_date: z.string().datetime({ offset: true }).pipe(z.coerce.date()),
    ticket_price: z.number().positive().max(1000000),
    seats_available: z.number().int().min(1).max(1000000),
});

export const updateEventSchema = createEventSchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, { message: 'At least one field is required' });

export const searchEventsSchema = z
    .object({
        name: z.string().trim().min(1).optional(),
        venue: z.string().trim().min(1).optional(),
        category: z.string().trim().toUpperCase().pipe(z.enum(categories)).optional(),
        from: z.coerce.date().optional(),
        to: z.coerce.date().optional(),
        minPrice: z.coerce.number().min(0).optional(),
        maxPrice: z.coerce.number().min(0).optional(),
    })
    .refine((q) => !q.from || !q.to || q.from <= q.to, {
        message: 'from must not be after to',
        path: ['from'],
    })
    .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
        message: 'minPrice must not be greater than maxPrice',
        path: ['minPrice'],
    });

export const addSeatsSchema = z.object({
    seats: z.number().int().min(1).max(1000000),
});