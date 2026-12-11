import { CATEGORY_META } from '../lib/categories';
import { formatDateTime, formatPrice, hasStarted } from '../lib/format';
import type { EventItem } from '../types';

interface EventCardProps {
    event: EventItem;
    onBook: (event: EventItem) => void;
}

export const EventCard = ({ event, onBook }: EventCardProps) => {
    const meta = CATEGORY_META[event.category];
    const started = hasStarted(event.event_date);
    const soldOut = event.seats_available === 0;
    const disabled = started || soldOut;
    const label = started ? 'Event started' : soldOut ? 'Sold out' : 'Book';

    return (
        <article className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-lg transition hover:-translate-y-1 hover:border-white/20">
            <div className={`flex h-24 items-center justify-center bg-gradient-to-br text-5xl ${meta.strip}`}>
                {meta.emoji}
            </div>

            <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}>
                        {meta.label}
                    </span>
                    <span className="text-xs text-slate-500">{event.code}</span>
                </div>

                <h3 className="text-lg font-semibold text-white">{event.name}</h3>

                <div className="space-y-1 text-sm text-slate-400">
                    <p>📍 {event.venue}</p>
                    <p>🗓️ {formatDateTime(event.event_date)}</p>
                </div>

                <div className="mt-auto flex items-end justify-between pt-2">
                    <div>
                        <p className="text-xl font-bold text-white">{formatPrice(event.ticket_price)}</p>
                        <p className={`text-xs ${soldOut ? 'text-red-400' : 'text-slate-400'}`}>
                            {soldOut ? 'No seats left' : `${event.seats_available} seats left`}
                        </p>
                    </div>
                    <button
                        onClick={() => onBook(event)}
                        disabled={disabled}
                        className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
                    >
                        {label}
                    </button>
                </div>
            </div>
        </article>
    );
};