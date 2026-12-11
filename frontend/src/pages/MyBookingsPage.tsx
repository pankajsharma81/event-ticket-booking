import { useState } from 'react';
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
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">My bookings</h1>
                <p className="mt-1 text-slate-400">Your tickets, past and present.</p>
            </div>

            {error && <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map((n) => (
                        <div key={n} className="h-28 animate-pulse rounded-2xl bg-slate-900" />
                    ))}
                </div>
            ) : bookings.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 py-16 text-center text-slate-400">
                    You have no bookings yet.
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