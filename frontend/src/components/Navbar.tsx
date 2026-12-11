import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/80 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
                <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white">
                    <span className="text-2xl">🎟️</span>
                    <span className="hidden sm:inline">TicketHub</span>
                </Link>

                <nav className="flex items-center gap-4 text-sm">
                    <Link to="/" className="text-slate-300 transition hover:text-white">
                        Events
                    </Link>
                </nav>

                <div className="flex items-center gap-3">
                    <div className="hidden text-right sm:block">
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
            </div>
        </header>
    );
};