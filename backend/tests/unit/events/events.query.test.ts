import { buildEventWhere } from '../../../src/modules/events/events.query';

const now = new Date('2030-01-01T00:00:00.000Z');

describe('buildEventWhere', () => {
    it('limits results to upcoming events when there are no filters', () => {
        expect(buildEventWhere({}, now)).toEqual({ event_date: { gte: now } });
    });

    it('filters by name case-insensitively', () => {
        expect(buildEventWhere({ name: 'rock' }, now)).toEqual({
            event_date: { gte: now },
            name: { contains: 'rock', mode: 'insensitive' },
        });
    });

    it('filters by venue case-insensitively', () => {
        expect(buildEventWhere({ venue: 'arena' }, now)).toEqual({
            event_date: { gte: now },
            venue: { contains: 'arena', mode: 'insensitive' },
        });
    });

    it('filters by category', () => {
        expect(buildEventWhere({ category: 'SPORTS' }, now)).toEqual({
            event_date: { gte: now },
            category: 'SPORTS',
        });
    });

    it('uses the from date when it is later than now', () => {
        const from = new Date('2030-02-01T00:00:00.000Z');
        expect(buildEventWhere({ from }, now)).toEqual({ event_date: { gte: from } });
    });

    it('ignores a from date that is in the past', () => {
        const from = new Date('2029-12-01T00:00:00.000Z');
        expect(buildEventWhere({ from }, now)).toEqual({ event_date: { gte: now } });
    });

    it('applies the to date as an upper bound', () => {
        const to = new Date('2030-03-01T00:00:00.000Z');
        expect(buildEventWhere({ to }, now)).toEqual({ event_date: { gte: now, lte: to } });
    });

    it('applies a full price range', () => {
        expect(buildEventWhere({ minPrice: 100, maxPrice: 500 }, now)).toEqual({
            event_date: { gte: now },
            ticket_price: { gte: 100, lte: 500 },
        });
    });

    it('applies only the side of the price range that is given', () => {
        expect(buildEventWhere({ maxPrice: 500 }, now)).toEqual({
            event_date: { gte: now },
            ticket_price: { lte: 500 },
        });
    });
});