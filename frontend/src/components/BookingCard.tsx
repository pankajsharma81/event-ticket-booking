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
        <article className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="flex items-start gap-4 sm:flex-1 sm:items-center">
                <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-3xl sm:h-16 sm:w-16 ${meta.strip} ${cancelled ? 'opacity-50 grayscale' : ''}`}
                >
                    {meta.emoji}
                </div>

                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <h3 className="line-clamp-2 text-base font-semibold sm:text-lg">{event.name}</h3>
                        <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                                cancelled
                                    ? 'bg-danger-50 text-danger-600 ring-danger-200'
                                    : 'bg-success-50 text-success-600 ring-success-600/20'
                            }`}
                        >
                            {cancelled ? 'Cancelled' : 'Confirmed'}
                        </span>
                    </div>
                    <p className="mt-1 break-words text-sm text-muted">
                        📍 {event.venue}
                        <span className="hidden sm:inline"> · </span>
                        <br className="sm:hidden" />
                        🗓️ {formatDateTime(event.event_date)}
                    </p>
                    <p className="mt-1 text-xs text-faint">
                        Booked {formatDateTime(booking.booked_at)}
                        {booking.cancelled_at && ` · Cancelled ${formatDateTime(booking.cancelled_at)}`}
                    </p>
                </div>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-line pt-3 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                <div className="sm:text-right">
                    <p className="num text-lg font-bold text-ink">{formatPrice(booking.total_price)}</p>
                    <p className="text-xs text-muted">
                        {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}
                    </p>
                </div>
                {canCancel && (
                    <button
                        onClick={() => onCancel(booking)}
                        disabled={cancelling}
                        className="btn btn-danger btn-sm"
                    >
                        {cancelling ? 'Cancelling...' : 'Cancel'}
                    </button>
                )}
            </div>
        </article>
    );
};