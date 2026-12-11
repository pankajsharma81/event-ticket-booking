import { useEffect, useState } from 'react';
import { api, getErrorMessage } from '../lib/api';
import { formatDateTime, formatPrice } from '../lib/format';
import type { EventItem } from '../types';

interface BookModalProps {
    event: EventItem;
    onClose: () => void;
    onBooked: (tickets: number) => void;
}

export const BookModal = ({ event, onClose, onBooked }: BookModalProps) => {
    const [tickets, setTickets] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const total = Number(event.ticket_price) * tickets;

    const confirm = async () => {
        setError('');
        setLoading(true);
        try {
            await api.post(`/events/${event.uuid}/book`, { tickets });
            onBooked(tickets);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 px-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-xl font-bold text-white">{event.name}</h2>
                <p className="mt-1 text-sm text-slate-400">
                    {event.venue} · {formatDateTime(event.event_date)}
                </p>

                <div className="mt-6 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-300">Number of tickets</p>
                        <p className="text-xs text-slate-500">{event.seats_available} seats available</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setTickets((t) => Math.max(1, t - 1))}
                            disabled={tickets <= 1}
                            className="h-9 w-9 rounded-lg bg-slate-800 text-lg text-white transition hover:bg-slate-700 disabled:opacity-40"
                        >
                            −
                        </button>
                        <span className="w-8 text-center text-lg font-semibold text-white">{tickets}</span>
                        <button
                            onClick={() => setTickets((t) => Math.min(event.seats_available, t + 1))}
                            disabled={tickets >= event.seats_available}
                            className="h-9 w-9 rounded-lg bg-slate-800 text-lg text-white transition hover:bg-slate-700 disabled:opacity-40"
                        >
                            +
                        </button>
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-between rounded-lg bg-slate-800 px-4 py-3">
                    <span className="text-sm text-slate-300">
                        {formatPrice(event.ticket_price)} × {tickets}
                    </span>
                    <span className="text-lg font-bold text-white">{formatPrice(total)}</span>
                </div>

                {error && <p className="mt-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}

                <div className="mt-6 flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 rounded-lg border border-white/10 px-4 py-2 text-slate-200 transition hover:bg-white/10"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={confirm}
                        disabled={loading}
                        className="flex-1 rounded-lg bg-indigo-500 px-4 py-2 font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-60"
                    >
                        {loading ? 'Booking...' : 'Confirm booking'}
                    </button>
                </div>
            </div>
        </div>
    );
};