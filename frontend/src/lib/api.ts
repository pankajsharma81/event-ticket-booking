import type { User } from '../types';

const TOKEN_KEY = 'ticket_token';
const USER_KEY = 'ticket_user';

export const tokenStore = {
    get: () => localStorage.getItem(TOKEN_KEY),
    set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
    clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const userStore = {
    get: (): User | null => {
        try {
            const raw = localStorage.getItem(USER_KEY);
            return raw ? (JSON.parse(raw) as User) : null;
        } catch {
            return null;
        }
    },
    set: (user: User) => localStorage.setItem(USER_KEY, JSON.stringify(user)),
    clear: () => localStorage.removeItem(USER_KEY),
};

export class ApiError extends Error {
    status: number;
    details: unknown;

    constructor(message: string, status: number, details?: unknown) {
        super(message);
        this.status = status;
        this.details = details;
    }
}

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
    const token = tokenStore.get();

    const res = await fetch(`/api${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        },
    });

    const body = await res.json().catch(() => null);

    if (!res.ok) {
        if (res.status === 401 && !path.startsWith('/auth')) {
            tokenStore.clear();
            userStore.clear();
            window.location.assign('/login');
        }
        throw new ApiError(body?.message ?? 'Something went wrong', res.status, body?.error);
    }

    return body.data as T;
};

export const api = {
    get: <T>(path: string) => request<T>(path),
    post: <T>(path: string, body?: unknown) =>
        request<T>(path, { method: 'POST', body: JSON.stringify(body ?? {}) }),
    put: <T>(path: string, body: unknown) =>
        request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
    delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};

export const getErrorMessage = (err: unknown): string => {
    if (err instanceof ApiError) {
        if (Array.isArray(err.details) && err.details.length > 0) {
            return err.details
                .map((d: { path?: string; message?: string }) => `${d.path}: ${d.message}`)
                .join('. ');
        }
        return err.message;
    }
    return 'Something went wrong';
};