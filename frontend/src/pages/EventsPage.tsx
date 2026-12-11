import { useAuth } from '../context/AuthContext';

const EventsPage = () => {
    const { user, logout } = useAuth();

    return (
        <div className="min-h-screen bg-slate-950 p-8 text-white">
            <p>
                Logged in as {user?.name} ({user?.role})
            </p>
            <button onClick={logout} className="mt-4 rounded-lg bg-slate-800 px-4 py-2 hover:bg-slate-700">
                Log out
            </button>
        </div>
    );
};

export default EventsPage;