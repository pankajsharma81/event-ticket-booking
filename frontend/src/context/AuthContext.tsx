import { useState } from 'react';
import type { ReactNode } from 'react';
import { api, tokenStore, userStore } from '../lib/api';
import type { AuthResult, User } from '../types';
import { AuthContext } from './authContext';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(userStore.get());

    const persist = (result: AuthResult) => {
        tokenStore.set(result.token);
        userStore.set(result.user);
        setUser(result.user);
    };

    const login = async (email: string, password: string) => {
        persist(await api.post<AuthResult>('/auth/login', { email, password }));
    };

    const register = async (name: string, email: string, password: string) => {
        persist(await api.post<AuthResult>('/auth/register', { name, email, password }));
    };

    const logout = () => {
        tokenStore.clear();
        userStore.clear();
        setUser(null);
    };

    return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>;
};