import type { ReactNode } from 'react';

interface AuthLayoutProps {
    title: string;
    subtitle: string;
    children: ReactNode;
    footer: ReactNode;
}

const HIGHLIGHTS = [
    { emoji: '🎸', text: 'Concerts, conferences, sports and theatre in one place' },
    { emoji: '⚡', text: 'Book in seconds with live seat availability' },
    { emoji: '🧾', text: 'Manage and cancel your bookings anytime' },
];

export const AuthLayout = ({ title, subtitle, children, footer }: AuthLayoutProps) => (
    <div className="min-h-screen min-h-dvh bg-canvas lg:grid lg:grid-cols-2">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-violet-800 p-12 text-white lg:flex">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-fuchsia-400/20 blur-3xl" />

            <div className="relative flex items-center gap-2 font-display text-xl font-extrabold">
                <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-lg"
                >
                    🎟️
                </span>
                TicketHub
            </div>

            <div className="relative">
                <h2 className="max-w-md font-display text-4xl font-extrabold leading-tight text-white xl:text-5xl">
                    Your next great night out starts here.
                </h2>
                <ul className="mt-8 space-y-4">
                    {HIGHLIGHTS.map((h) => (
                        <li key={h.text} className="flex items-center gap-3 text-brand-100">
                            <span
                                aria-hidden="true"
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15"
                            >
                                {h.emoji}
                            </span>
                            {h.text}
                        </li>
                    ))}
                </ul>
            </div>

            <p className="relative text-sm text-brand-100/80">© {new Date().getFullYear()} TicketHub</p>
        </aside>

        <div className="flex min-h-screen min-h-dvh items-center justify-center bg-[radial-gradient(70%_50%_at_50%_0%,rgba(99,102,241,0.10),transparent)] px-4 py-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] lg:min-h-0 lg:bg-none">
            <div className="card w-full max-w-md p-6 sm:p-8 lg:border-0 lg:shadow-none">
                <div className="mb-6 text-center">
                    <div
                        aria-hidden="true"
                        className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-2xl lg:hidden"
                    >
                        🎟️
                    </div>
                    <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
                    <p className="mt-1 text-sm text-muted sm:text-base">{subtitle}</p>
                </div>
                {children}
                <p className="mt-6 text-center text-sm text-muted">{footer}</p>
            </div>
        </div>
    </div>
);