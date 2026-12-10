import request from 'supertest';
import app from '../../src/app';

describe('GET /api/health', () => {
    it('returns a success response', async () => {
        const res = await request(app).get('/api/health');
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
    });
});

describe('Unknown route', () => {
    it('returns 404 in the standard error shape', async () => {
        const res = await request(app).get('/api/does-not-exist');
        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toBeDefined();
    });
});