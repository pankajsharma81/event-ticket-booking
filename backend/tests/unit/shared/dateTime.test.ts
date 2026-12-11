import { hasStarted } from '../../../src/shared/utils/dateTime';

describe('hasStarted', () => {
    const now = new Date('2030-01-01T10:00:00.000Z');

    it('is true for a date in the past', () => {
        expect(hasStarted(new Date('2029-12-31T10:00:00.000Z'), now)).toBe(true);
    });

    it('is true when the date is exactly now', () => {
        expect(hasStarted(new Date(now), now)).toBe(true);
    });

    it('is false for a date in the future', () => {
        expect(hasStarted(new Date('2030-01-02T10:00:00.000Z'), now)).toBe(false);
    });
});