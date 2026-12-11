import { useState } from 'react';
import { AddSeatsModal } from '../components/AddSeatsModal';
import { EventFormModal } from '../components/EventFormModal';
import { useApiList } from '../hooks/useApiList';
import { api, getErrorMessage } from '../lib/api';
import { CATEGORY_META } from '../lib/categories';
import { formatDateTime, formatPrice } from '../lib/format';
import type { EventItem } from '../types';

type Dialog =
    | { type: 'form'; event?: EventItem }
    | { type: 'seats'; event: EventItem }
    | null;

const LOW_STOCK_THRESHOLD = 10;

const seatsClass = (seats: number) =>
    seats === 0 ? 'text-danger-600' : seats <= LOW_STOCK_THRESHOLD ? 'text-amber-600' : 'text-muted';

const AdminEventsPage = () => {
    const { data: events, loading, error, setError, reload } = useApiList<EventItem>('/events');
    const [dialog, setDialog] = useState<Dialog>(null);

    const remove = async (event: EventItem) => {
        if (!window.confirm(`Delete "${event.name}"? This cannot be undone.`)) return;
        try {
            await api.delete(`/events/${event.uuid}`);
            reload();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    const saved = () => {
        setDialog(null);
        reload();
    };

    const actions = (ev: EventItem) => (
        <div className="flex flex-wrap gap-2">
            <button className="btn btn-ghost btn-sm" onClick={() => setDialog({ type: 'seats', event: ev })}>
                + Seats
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setDialog({ type: 'form', event: ev })}>
                Edit
            </button>
            <button className="btn btn-danger btn-sm" onClick={() => remove(ev)}>
                Delete
            </button>
        </div>
    );

    return (
        <div className="space-y-5 sm:space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="page-title">Manage events</h1>
                    <p className="page-subtitle">Create, edit and remove events, or add seats.</p>
                </div>
                <button onClick={() => setDialog({ type: 'form' })} className="btn btn-primary w-full sm:w-auto">
                    + Add event
                </button>
            </div>

            {error && <p className="alert-error">{error}</p>}

            {loading ? (
                <div className="h-48 animate-pulse rounded-2xl bg-line/70" />
            ) : events.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-4 py-14 text-center sm:py-16">
                    <p className="text-4xl" aria-hidden="true">
                        🎪
                    </p>
                    <p className="mt-3 font-semibold text-ink">No events yet</p>
                    <p className="mt-1 text-sm text-muted">Add your first one to get started.</p>
                </div>
            ) : (
                <>
                    {/* Tablet / desktop: table */}
                    <div className="card hidden overflow-hidden md:block">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-line bg-subtle text-xs font-semibold uppercase tracking-wide text-muted">
                                <tr>
                                    <th className="px-5 py-3">Event</th>
                                    <th className="px-3 py-3">Date</th>
                                    <th className="px-3 py-3">Price</th>
                                    <th className="px-3 py-3">Seats</th>
                                    <th className="px-5 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {events.map((ev) => (
                                    <tr key={ev.uuid} className="transition hover:bg-subtle/60">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <span
                                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xl ${CATEGORY_META[ev.category].strip}`}
                                                >
                                                    {CATEGORY_META[ev.category].emoji}
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-ink">{ev.name}</p>
                                                    <p className="truncate text-xs text-muted">
                                                        {ev.code} · {ev.venue}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-muted">
                                            {formatDateTime(ev.event_date)}
                                        </td>
                                        <td className="num whitespace-nowrap px-3 py-4 font-semibold text-ink">
                                            {formatPrice(ev.ticket_price)}
                                        </td>
                                        <td
                                            className={`num whitespace-nowrap px-3 py-4 font-medium ${seatsClass(ev.seats_available)}`}
                                        >
                                            {ev.seats_available}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-end">{actions(ev)}</div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile: cards */}
                    <ul className="space-y-3 md:hidden">
                        {events.map((ev) => (
                            <li key={ev.uuid} className="card flex flex-col gap-3 p-4">
                                <div className="flex items-start gap-3">
                                    <span
                                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-2xl ${CATEGORY_META[ev.category].strip}`}
                                    >
                                        {CATEGORY_META[ev.category].emoji}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="line-clamp-2 text-base font-semibold">{ev.name}</h3>
                                        <p className="text-xs text-faint">{ev.code}</p>
                                        <p className="mt-1 break-words text-sm text-muted">
                                            {ev.venue} · {formatDateTime(ev.event_date)}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
                                    <p className="num font-semibold text-ink">{formatPrice(ev.ticket_price)}</p>
                                    <p className={`num text-sm font-medium ${seatsClass(ev.seats_available)}`}>
                                        {ev.seats_available} seats
                                    </p>
                                </div>
                                {actions(ev)}
                            </li>
                        ))}
                    </ul>
                </>
            )}

            {dialog?.type === 'form' && (
                <EventFormModal event={dialog.event} onClose={() => setDialog(null)} onSaved={saved} />
            )}
            {dialog?.type === 'seats' && (
                <AddSeatsModal event={dialog.event} onClose={() => setDialog(null)} onSaved={saved} />
            )}
        </div>
    );
};

export default AdminEventsPage;