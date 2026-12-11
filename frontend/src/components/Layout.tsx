import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export const Layout = () => (
    <div className="relative min-h-screen overflow-x-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(99,102,241,0.10),transparent)]" />
        <Navbar />
        <main className="relative mx-auto w-full max-w-6xl px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-10 lg:px-8">
            <Outlet />
        </main>
    </div>
);