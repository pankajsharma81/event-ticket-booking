import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookingCard } from '../components/BookingCard';
import { useApiList } from '../hooks/useApiList';
import { api, getErrorMessage } from '../lib/api';
import type { Booking } from '../types';

const MyBookingsPage = () => {
    const { data: bookings, loading, error, setError, reload } = useApiList<Booking>('/bookings/me');
    const [cancellingId, setCancellingId] = useState<string | null>(null);

    const handleCancel = async (booking: Booking) => {
        if (!window.confirm(`Cancel ${booking.tickets} ticket(s) for ${booking.event.name}?`)) return;
        setCancellingId(booking.uuid);
        try {
            await api.post(`/bookings/${booking.uuid}/cancel`);
            reload();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setCancellingId(null);
        }
    };

    return (
        <div className="space-y-5 sm:space-y-6">
            <div>
                <h1 className="page-title">My bookings</h1>
                <p className="page-subtitle">Your tickets, past and present.</p>
            </div>

            {error && <p className="alert-error">{error}</p>}

            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map((n) => (
                        <div key={n} className="h-32 animate-pulse rounded-2xl bg-line/70 sm:h-28" />
                    ))}
                </div>
            ) : bookings.length === 0 ? (
                <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-line-strong bg-surface px-4 py-14 text-center sm:py-16">
                    <p className="text-4xl" aria-hidden="true">
                        🎟️
                    </p>
                    <div>
                        <p className="font-semibold text-ink">No bookings yet</p>
                        <p className="mt-1 text-sm text-muted">Book your first event and it will show up here.</p>
                    </div>
                    <Link to="/" className="btn btn-primary">
                        Browse events
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map((b) => (
                        <BookingCard
                            key={b.uuid}
                            booking={b}
                            cancelling={cancellingId === b.uuid}
                            onCancel={handleCancel}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyBookingsPage;