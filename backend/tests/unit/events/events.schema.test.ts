import {
    createEventSchema,
    searchEventsSchema,
    updateEventSchema,
} from '../../../src/modules/events/events.schema';

const valid = {
    code: 'evt-001',
    name: 'Rock Night',
    venue: 'Delhi Arena',
    category: 'CONCERT',
    event_date: '2030-01-01T10:00:00.000Z',
    ticket_price: 500,
    seats_available: 100,
};

describe('createEventSchema', () => {
    it('parses a valid body, uppercases the code and converts the date', () => {
        const result = createEventSchema.parse(valid);
        expect(result.code).toBe('EVT-001');
        expect(result.event_date).toBeInstanceOf(Date);
    });

    it.each([
        ['zero price', { ticket_price: 0 }],
        ['negative price', { ticket_price: -5 }],
        ['negative seats', { seats_available: -1 }],
        ['zero seats', { seats_available: 0 }],
        ['fractional seats', { seats_available: 1.5 }],
        ['unknown category', { category: 'PARTY' }],
        ['invalid date', { event_date: 'not-a-date' }],
        ['empty name', { name: '' }],
        ['missing code', { code: undefined }],
    ])('rejects %s', (_label, override) => {
        expect(createEventSchema.safeParse({ ...valid, ...override }).success).toBe(false);
    });
});

describe('updateEventSchema', () => {
    it('accepts a partial body', () => {
        expect(updateEventSchema.safeParse({ name: 'New Name' }).success).toBe(true);
    });

    it('rejects an empty body', () => {
        expect(updateEventSchema.safeParse({}).success).toBe(false);
    });

    it('still validates the provided fields', () => {
        expect(updateEventSchema.safeParse({ ticket_price: 0 }).success).toBe(false);
    });
});

describe('searchEventsSchema', () => {
    it('coerces query strings into typed filters', () => {
        const result = searchEventsSchema.parse({
            minPrice: '100',
            maxPrice: '500',
            category: 'concert',
            from: '2030-01-01',
        });
        expect(result.minPrice).toBe(100);
        expect(result.maxPrice).toBe(500);
        expect(result.category).toBe('CONCERT');
        expect(result.from).toBeInstanceOf(Date);
    });

    it('accepts an empty query', () => {
        expect(searchEventsSchema.safeParse({}).success).toBe(true);
    });

    it('rejects minPrice greater than maxPrice', () => {
        expect(searchEventsSchema.safeParse({ minPrice: '500', maxPrice: '100' }).success).toBe(false);
    });

    it('rejects from later than to', () => {
        expect(
            searchEventsSchema.safeParse({ from: '2030-02-01', to: '2030-01-01' }).success,
        ).toBe(false);
    });

    it('rejects an unknown category', () => {
        expect(searchEventsSchema.safeParse({ category: 'party' }).success).toBe(false);
    });
});