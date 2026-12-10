import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AuthService } from '../../../src/modules/auth/auth.service';
import { AuthRepo } from '../../../src/modules/auth/auth.repo';
import { AppError } from '../../../src/core/errors/AppError';
import { env } from '../../../src/config/env';

jest.mock('../../../src/modules/auth/auth.repo');

const mockedRepo = jest.mocked(AuthRepo);

const payload = { name: 'Pankaj', email: 'pankaj@example.com', password: 'Secret123' };

const dbUser = {
    id: 1,
    uuid: 'user-uuid-1',
    email: payload.email,
    name: payload.name,
    role: 'USER' as const,
    created_at: new Date(),
};

beforeEach(() => jest.clearAllMocks());

describe('AuthService.register', () => {
    it('stores a hashed password with the USER role and returns a token', async () => {
        mockedRepo.findByEmail.mockResolvedValue(null);
        mockedRepo.create.mockResolvedValue(dbUser);

        const result = await AuthService.register(payload);

        const saved = mockedRepo.create.mock.calls[0][0];
        expect(saved.password).not.toBe(payload.password);
        expect(await bcrypt.compare(payload.password, saved.password)).toBe(true);
        expect(saved.role).toBe('USER');
        expect(result.user).toEqual(dbUser);
        expect(typeof result.token).toBe('string');
    });

    it('rejects a duplicate email with 409', async () => {
        mockedRepo.findByEmail.mockResolvedValue({ ...dbUser, password: 'hash' });

        await expect(AuthService.register(payload)).rejects.toMatchObject({ statusCode: 409 });
        expect(mockedRepo.create).not.toHaveBeenCalled();
    });
});

describe('AuthService.login', () => {
    it('returns the user without password and a valid token', async () => {
        const hash = await bcrypt.hash(payload.password, 4);
        mockedRepo.findByEmail.mockResolvedValue({ ...dbUser, password: hash });

        const result = await AuthService.login({ email: payload.email, password: payload.password });

        expect(result.user).toEqual(dbUser);
        expect(result.user).not.toHaveProperty('password');
        const decoded = jwt.verify(result.token, env.JWT_SECRET) as jwt.JwtPayload;
        expect(decoded.sub).toBe(dbUser.uuid);
        expect(decoded.role).toBe('USER');
    });

    it('rejects an unknown email with 401', async () => {
        mockedRepo.findByEmail.mockResolvedValue(null);

        const promise = AuthService.login({ email: 'none@example.com', password: 'Secret123' });
        await expect(promise).rejects.toBeInstanceOf(AppError);
        await expect(promise).rejects.toMatchObject({ statusCode: 401 });
    });

    it('rejects a wrong password with 401', async () => {
        const hash = await bcrypt.hash('OtherPass1', 4);
        mockedRepo.findByEmail.mockResolvedValue({ ...dbUser, password: hash });

        await expect(
            AuthService.login({ email: payload.email, password: payload.password }),
        ).rejects.toMatchObject({ statusCode: 401 });
    });
});