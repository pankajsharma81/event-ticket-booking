import { useState } from 'react';
import type { FormEvent } from 'react';
import { Field } from './Field';
import { Modal } from './Modal';
import { api, getErrorMessage } from '../lib/api';
import { CATEGORIES, CATEGORY_META } from '../lib/categories';
import type { EventCategory, EventItem } from '../types';

interface EventFormModalProps {
    event?: EventItem;
    onClose: () => void;
    onSaved: () => void;
}

const toLocalInput = (iso: string) => {
    const d = new Date(iso);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
};

export const EventFormModal = ({ event, onClose, onSaved }: EventFormModalProps) => {
    const [form, setForm] = useState({
        code: event?.code ?? '',
        name: event?.name ?? '',
        venue: event?.venue ?? '',
        category: (event?.category ?? 'CONCERT') as EventCategory,
        event_date: event ? toLocalInput(event.event_date) : '',
        ticket_price: event?.ticket_price ?? '',
        seats_available: event ? String(event.seats_available) : '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
        setForm((f) => ({ ...f, [key]: e.target.value }));

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const payload = {
            code: form.code,
            name: form.name,
            venue: form.venue,
            category: form.category,
            event_date: new Date(form.event_date).toISOString(),
            ticket_price: Number(form.ticket_price),
            seats_available: Number(form.seats_available),
        };

        try {
            if (event) await api.put(`/events/${event.uuid}`, payload);
            else await api.post('/events', payload);
            onSaved();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal title={event ? 'Edit event' : 'Add event'} onClose={onClose}>
            <form onSubmit={submit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Event code" value={form.code} onChange={set('code')} required placeholder="CON-001" />
                    <label className="block">
                        <span className="mb-1 block text-sm font-medium text-slate-300">Category</span>
                        <select
                            value={form.category}
                            onChange={set('category')}
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                        >
                            {CATEGORIES.map((c) => (
                                <option key={c} value={c}>
                                    {CATEGORY_META[c].label}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
                <Field label="Name" value={form.name} onChange={set('name')} required />
                <Field label="Venue" value={form.venue} onChange={set('venue')} required />
                <Field label="Date & time" type="datetime-local" value={form.event_date} onChange={set('event_date')} required />
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Ticket price (₹)" type="number" min="1" step="0.01" value={form.ticket_price} onChange={set('ticket_price')} required />
                    <Field label="Seats" type="number" min="1" step="1" value={form.seats_available} onChange={set('seats_available')} required />
                </div>

                {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}

                <div className="flex gap-3 pt-2">
                    <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-white/10 px-4 py-2 text-slate-200 hover:bg-white/10">
                        Cancel
                    </button>
                    <button type="submit" disabled={loading} className="flex-1 rounded-lg bg-indigo-500 px-4 py-2 font-semibold text-white hover:bg-indigo-400 disabled:opacity-60">
                        {loading ? 'Saving...' : event ? 'Save changes' : 'Create event'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};