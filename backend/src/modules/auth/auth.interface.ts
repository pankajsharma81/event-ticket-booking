export type UserRole = 'ADMIN' | 'USER';

export interface AuthUser {
    id: number;
    uuid: string;
    email: string;
    name: string;
    role: UserRole;
    created_at: Date;
}

export interface UserWithPassword extends AuthUser {
    password: string;
}

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface TokenPayload {
    sub: string;
    id: number;
    role: UserRole;
}

export interface AuthContext {
    id: number;
    uuid: string;
    role: UserRole;
}