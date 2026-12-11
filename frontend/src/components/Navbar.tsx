import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm transition ${
        isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:text-white'
    }`;

export const Navbar = () => {
    const { user, logout } = useAuth();
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);

    const links = (
        <>
            <NavLink to="/" end className={linkClass} onClick={close}>
                Events
            </NavLink>
            <NavLink to="/my-bookings" className={linkClass} onClick={close}>
                My bookings
            </NavLink>
            {user?.role === 'ADMIN' && (
                <NavLink to="/admin/events" className={linkClass} onClick={close}>
                    Manage events
                </NavLink>
            )}
        </>
    );

    return (
        <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/80 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
                <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white">
                    <span className="text-2xl">🎟️</span>
                    <span>TicketHub</span>
                </Link>

                <nav className="hidden items-center gap-1 md:flex">{links}</nav>

                <div className="hidden items-center gap-3 md:flex">
                    <div className="text-right">
                        <p className="text-sm font-medium text-white">{user?.name}</p>
                        <p className="text-xs text-slate-400">{user?.role === 'ADMIN' ? 'Admin' : 'Member'}</p>
                    </div>
                    <button
                        onClick={logout}
                        className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-white/10"
                    >
                        Log out
                    </button>
                </div>

                <button
                    aria-label="Toggle menu"
                    aria-expanded={open}
                    onClick={() => setOpen((o) => !o)}
                    className="rounded-lg border border-white/10 px-3 py-1.5 text-slate-200 md:hidden"
                >
                    {open ? '✕' : '☰'}
                </button>
            </div>

            {open && (
                <div className="space-y-1 border-t border-white/10 px-4 py-3 md:hidden">
                    <nav className="flex flex-col">{links}</nav>
                    <div className="flex items-center justify-between border-t border-white/10 pt-3">
                        <span className="text-sm text-slate-300">{user?.name}</span>
                        <button onClick={logout} className="text-sm text-red-300">
                            Log out
                        </button>
                    </div>
                </div>
            )}
        </header>
    );
};