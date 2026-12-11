import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2.5 text-sm font-medium transition md:py-2 ${
        isActive ? 'bg-brand-50 text-brand-700' : 'text-muted hover:bg-subtle hover:text-ink'
    }`;

export const Navbar = () => {
    const { user, logout } = useAuth();
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    const isAdmin = user?.role === 'ADMIN';
    const initial = user?.name?.charAt(0).toUpperCase() ?? '?';

    const links = (
        <>
            <NavLink to="/" end className={linkClass} onClick={close}>
                Events
            </NavLink>
            <NavLink to="/my-bookings" className={linkClass} onClick={close}>
                My bookings
            </NavLink>
            {isAdmin && (
                <NavLink to="/admin/events" className={linkClass} onClick={close}>
                    Manage events
                </NavLink>
            )}
        </>
    );

    return (
        <header className="sticky top-0 z-30 border-b border-line bg-surface/85 pt-[env(safe-area-inset-top)] backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
                <Link
                    to="/"
                    onClick={close}
                    className="flex items-center gap-2 font-display text-lg font-extrabold text-ink sm:text-xl"
                >
                    <span
                        aria-hidden="true"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-base shadow-sm"
                    >
                        🎟️
                    </span>
                    TicketHub
                </Link>

                <nav className="hidden items-center gap-1 md:flex">{links}</nav>

                <div className="hidden items-center gap-3 md:flex">
                    <div className="flex items-center gap-2">
                        <span
                            aria-hidden="true"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700"
                        >
                            {initial}
                        </span>
                        <span className="max-w-[10rem] truncate text-sm font-medium text-ink">{user?.name}</span>
                        {isAdmin && (
                            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-100">
                                Admin
                            </span>
                        )}
                    </div>
                    <button onClick={logout} className="btn btn-ghost btn-sm">
                        Log out
                    </button>
                </div>

                <button
                    aria-label="Toggle menu"
                    aria-expanded={open}
                    aria-controls="mobile-menu"
                    onClick={() => setOpen((o) => !o)}
                    className="btn btn-ghost !px-3 text-lg md:hidden"
                >
                    {open ? '✕' : '☰'}
                </button>
            </div>

            {open && (
                <div id="mobile-menu" className="border-t border-line bg-surface px-4 py-3 md:hidden">
                    <nav className="flex flex-col gap-1">{links}</nav>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
                        <div className="flex min-w-0 items-center gap-2">
                            <span
                                aria-hidden="true"
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700"
                            >
                                {initial}
                            </span>
                            <span className="truncate text-sm font-medium text-ink">{user?.name}</span>
                            {isAdmin && (
                                <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-100">
                                    Admin
                                </span>
                            )}
                        </div>
                        <button onClick={logout} className="btn btn-danger btn-sm shrink-0">
                            Log out
                        </button>
                    </div>
                </div>
            )}
        </header>
    );
};