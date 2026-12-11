import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { userStore } from '../lib/api';
import type { Role, User } from '../types';
import { ProtectedRoute } from './ProtectedRoute';

const makeUser = (role: Role): User => ({
    id: 1,
    uuid: 'user-1',
    email: 'test@example.com',
    name: 'Test User',
    role,
    created_at: '2026-01-01T00:00:00.000Z',
});

const renderAt = (path: string) =>
    render(
        <AuthProvider>
            <MemoryRouter initialEntries={[path]}>
                <Routes>
                    <Route path="/login" element={<p>Login screen</p>} />
                    <Route element={<ProtectedRoute />}>
                        <Route path="/" element={<p>Home screen</p>} />
                    </Route>
                    <Route element={<ProtectedRoute role="ADMIN" />}>
                        <Route path="/admin" element={<p>Admin screen</p>} />
                    </Route>
                </Routes>
            </MemoryRouter>
        </AuthProvider>,
    );

describe('ProtectedRoute', () => {
    beforeEach(() => localStorage.clear());

    it('sends a logged-out visitor to the login page', () => {
        renderAt('/');

        expect(screen.getByText('Login screen')).toBeInTheDocument();
    });

    it('lets a logged-in user through', () => {
        userStore.set(makeUser('USER'));
        renderAt('/');

        expect(screen.getByText('Home screen')).toBeInTheDocument();
    });

    it('keeps a normal user out of admin pages', () => {
        userStore.set(makeUser('USER'));
        renderAt('/admin');

        expect(screen.getByText('Home screen')).toBeInTheDocument();
        expect(screen.queryByText('Admin screen')).not.toBeInTheDocument();
    });

    it('lets an admin into admin pages', () => {
        userStore.set(makeUser('ADMIN'));
        renderAt('/admin');

        expect(screen.getByText('Admin screen')).toBeInTheDocument();
    });
});