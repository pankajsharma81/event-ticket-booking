import { CATEGORY_META } from '../lib/categories';
import { formatDateTime, formatPrice, hasStarted } from '../lib/format';
import type { Booking } from '../types';

interface BookingCardProps {
    booking: Booking;
    cancelling: boolean;
    onCancel: (booking: Booking) => void;
}

export const BookingCard = ({ booking, cancelling, onCancel }: BookingCardProps) => {
    const { event } = booking;
    const meta = CATEGORY_META[event.category];
    const cancelled = booking.status === 'CANCELLED';
    const canCancel = !cancelled && !hasStarted(event.event_date);

    return (
        <article className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-900 p-4 sm:flex-row sm:items-center sm:p-5">
            <div
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-3xl ${meta.strip} ${cancelled ? 'opacity-40 grayscale' : ''}`}
            >
                {meta.emoji}
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-lg font-semibold text-white">{event.name}</h3>
                    <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            cancelled ? 'bg-red-500/15 text-red-300' : 'bg-emerald-500/15 text-emerald-300'
                        }`}
                    >
                        {cancelled ? 'Cancelled' : 'Confirmed'}
                    </span>
                </div>
                <p className="mt-1 text-sm text-slate-400">
                    📍 {event.venue} · 🗓️ {formatDateTime(event.event_date)}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                    Booked {formatDateTime(booking.booked_at)}
                    {booking.cancelled_at && ` · Cancelled ${formatDateTime(booking.cancelled_at)}`}
                </p>
            </div>

            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="sm:text-right">
                    <p className="text-lg font-bold text-white">{formatPrice(booking.total_price)}</p>
                    <p className="text-xs text-slate-400">
                        {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}
                    </p>
                </div>
                {canCancel && (
                    <button
                        onClick={() => onCancel(booking)}
                        disabled={cancelling}
                        className="rounded-lg border border-red-400/40 px-3 py-1.5 text-sm font-medium text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                        {cancelling ? 'Cancelling...' : 'Cancel'}
                    </button>
                )}
            </div>
        </article>
    );
};