import { useState } from 'react';
import { Modal } from './Modal';
import { api, getErrorMessage } from '../lib/api';
import { formatDateTime, formatPrice } from '../lib/format';
import type { EventItem } from '../types';

interface BookModalProps {
    event: EventItem;
    onClose: () => void;
    onBooked: (tickets: number) => void;
}

const stepperClass =
    'flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-surface text-xl text-ink transition hover:bg-subtle active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:w-10';

export const BookModal = ({ event, onClose, onBooked }: BookModalProps) => {
    const [tickets, setTickets] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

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
        <Modal title={event.name} subtitle={`${event.venue} · ${formatDateTime(event.event_date)}`} onClose={onClose}>
            <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">Number of tickets</p>
                    <p className="text-xs text-muted">{event.seats_available} seats available</p>
                </div>
                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    <button
                        type="button"
                        aria-label="Fewer tickets"
                        onClick={() => setTickets((t) => Math.max(1, t - 1))}
                        disabled={tickets <= 1}
                        className={stepperClass}
                    >
                        −
                    </button>
                    <span
                        aria-live="polite"
                        className="num w-8 text-center font-display text-xl font-bold text-ink"
                    >
                        {tickets}
                    </span>
                    <button
                        type="button"
                        aria-label="More tickets"
                        onClick={() => setTickets((t) => Math.min(event.seats_available, t + 1))}
                        disabled={tickets >= event.seats_available}
                        className={stepperClass}
                    >
                        +
                    </button>
                </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-brand-100 bg-brand-50 px-4 py-3">
                <span className="num text-sm text-muted">
                    {formatPrice(event.ticket_price)} × {tickets}
                </span>
                <span className="num font-display text-2xl font-extrabold text-brand-600">{formatPrice(total)}</span>
            </div>

            {error && (
                <p role="alert" className="alert-error mt-4">
                    {error}
                </p>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                <button type="button" onClick={onClose} className="btn btn-ghost sm:flex-1">
                    Cancel
                </button>
                <button type="button" onClick={confirm} disabled={loading} className="btn btn-primary sm:flex-1">
                    {loading ? 'Booking...' : 'Confirm booking'}
                </button>
            </div>
        </Modal>
    );
};