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

    const btn = 'rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10';

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Manage events</h1>
                    <p className="mt-1 text-slate-400">Create, edit and remove events, or add seats.</p>
                </div>
                <button
                    onClick={() => setDialog({ type: 'form' })}
                    className="rounded-lg bg-indigo-500 px-4 py-2 font-semibold text-white hover:bg-indigo-400"
                >
                    + Add event
                </button>
            </div>

            {error && <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

            {loading ? (
                <div className="h-48 animate-pulse rounded-2xl bg-slate-900" />
            ) : events.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 py-16 text-center text-slate-400">
                    No events yet. Add your first one.
                </div>
            ) : (
                <ul className="space-y-3">
                    {events.map((ev) => (
                        <li
                            key={ev.uuid}
                            className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-900 p-4 md:flex-row md:items-center"
                        >
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xl">{CATEGORY_META[ev.category].emoji}</span>
                                    <h3 className="font-semibold text-white">{ev.name}</h3>
                                    <span className="text-xs text-slate-500">{ev.code}</span>
                                </div>
                                <p className="mt-1 text-sm text-slate-400">
                                    {ev.venue} · {formatDateTime(ev.event_date)}
                                </p>
                            </div>
                            <div className="text-sm text-slate-300 md:text-right">
                                <p className="font-semibold text-white">{formatPrice(ev.ticket_price)}</p>
                                <p className={ev.seats_available === 0 ? 'text-red-400' : 'text-slate-400'}>
                                    {ev.seats_available} seats
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <button className={btn} onClick={() => setDialog({ type: 'seats', event: ev })}>+ Seats</button>
                                <button className={btn} onClick={() => setDialog({ type: 'form', event: ev })}>Edit</button>
                                <button className={`${btn} !border-red-400/40 !text-red-300`} onClick={() => remove(ev)}>Delete</button>
                            </div>
                        </li>
                    ))}
                </ul>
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