import { CATEGORY_META } from '../lib/categories';
import { formatDay, formatMonth, formatPrice, formatWeekdayTime, hasStarted } from '../lib/format';
import type { EventItem } from '../types';

interface EventCardProps {
    event: EventItem;
    onBook: (event: EventItem) => void;
}

const LOW_STOCK_THRESHOLD = 10;

export const EventCard = ({ event, onBook }: EventCardProps) => {
    const meta = CATEGORY_META[event.category];
    const started = hasStarted(event.event_date);
    const soldOut = event.seats_available === 0;
    const lowStock = !soldOut && event.seats_available <= LOW_STOCK_THRESHOLD;
    const disabled = started || soldOut;
    const label = started ? 'Event started' : soldOut ? 'Sold out' : 'Book';

    return (
        <article className="card group relative flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-card-hover">
            <div className={`relative flex items-start justify-between bg-gradient-to-br p-4 ${meta.strip}`}>
                <div className="rounded-xl bg-white/85 px-3 py-2 text-center shadow-sm backdrop-blur">
                    <p className="num font-display text-3xl font-extrabold leading-none text-ink">
                        {formatDay(event.event_date)}
                    </p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wide text-brand-600">
                        {formatMonth(event.event_date)}
                    </p>
                </div>
                <span className="text-5xl drop-shadow-sm" aria-hidden="true">
                    {meta.emoji}
                </span>
            </div>

            <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}>{meta.label}</span>
                    <span className="truncate text-xs text-faint">{event.code}</span>
                </div>
                <h3 className="line-clamp-2 text-lg font-bold leading-snug sm:text-xl">{event.name}</h3>
                <p className="break-words text-sm text-muted">📍 {event.venue}</p>
                <p className="text-sm text-muted">🕒 {formatWeekdayTime(event.event_date)}</p>
            </div>

            <div className="relative border-t border-dashed border-line-strong">
                <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full border border-line bg-canvas" />
                <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full border border-line bg-canvas" />
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                    <div className="min-w-0">
                        <p className="num font-display text-2xl font-extrabold text-brand-600">
                            {formatPrice(event.ticket_price)}
                        </p>
                        <p
                            className={`text-xs font-medium ${
                                soldOut ? 'text-danger-600' : lowStock ? 'text-amber-600' : 'text-muted'
                            }`}
                        >
                            {soldOut
                                ? 'No seats left'
                                : lowStock
                                  ? `Only ${event.seats_available} left`
                                  : `${event.seats_available} seats left`}
                        </p>
                    </div>
                    <button onClick={() => onBook(event)} disabled={disabled} className="btn btn-primary">
                        {label}
                    </button>
                </div>
            </div>
        </article>
    );
};