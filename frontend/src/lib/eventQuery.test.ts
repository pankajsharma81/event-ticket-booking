import { describe, expect, it } from 'vitest';
import { buildQuery, EMPTY_FILTERS, hasActiveFilters } from './eventQuery';

describe('hasActiveFilters', () => {
    it('is false when every filter is empty', () => {
        expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    });

    it('ignores filters that only contain spaces', () => {
        expect(hasActiveFilters({ ...EMPTY_FILTERS, name: '   ' })).toBe(false);
    });

    it('is true when any filter has a value', () => {
        expect(hasActiveFilters({ ...EMPTY_FILTERS, venue: 'Arena' })).toBe(true);
    });
});

describe('buildQuery', () => {
    it('returns an empty string when no filter is set', () => {
        expect(buildQuery(EMPTY_FILTERS)).toBe('');
    });

    it('trims text filters and skips blank ones', () => {
        const params = new URLSearchParams(buildQuery({ ...EMPTY_FILTERS, name: '  rock  ', venue: ' ' }));

        expect(params.get('name')).toBe('rock');
        expect(params.has('venue')).toBe(false);
    });

    it('passes category and price range through', () => {
        const params = new URLSearchParams(
            buildQuery({ ...EMPTY_FILTERS, category: 'SPORTS', minPrice: '100', maxPrice: '900' }),
        );

        expect(params.get('category')).toBe('SPORTS');
        expect(params.get('minPrice')).toBe('100');
        expect(params.get('maxPrice')).toBe('900');
    });

    it('turns the date range into start-of-day and end-of-day timestamps', () => {
        const params = new URLSearchParams(buildQuery({ ...EMPTY_FILTERS, from: '2026-06-01', to: '2026-06-30' }));

        expect(params.get('from')).toBe(new Date('2026-06-01T00:00:00').toISOString());
        expect(params.get('to')).toBe(new Date('2026-06-30T23:59:59').toISOString());
    });
});