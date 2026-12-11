import { useState } from 'react';
import type { FormEvent } from 'react';
import { Field } from './Field';
import { Modal } from './Modal';
import { api, getErrorMessage } from '../lib/api';
import type { EventItem } from '../types';

interface AddSeatsModalProps {
    event: EventItem;
    onClose: () => void;
    onSaved: () => void;
}

export const AddSeatsModal = ({ event, onClose, onSaved }: AddSeatsModalProps) => {
    const [seats, setSeats] = useState('10');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await api.post(`/events/${event.uuid}/add-seats`, { seats: Number(seats) });
            onSaved();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal title="Add seats" subtitle={`${event.name} · ${event.seats_available} seats now`} onClose={onClose}>
            <form onSubmit={submit} className="space-y-4">
                <Field label="Seats to add" type="number" min="1" step="1" value={seats} onChange={(e) => setSeats(e.target.value)} required />
                {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
                <div className="flex gap-3">
                    <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-white/10 px-4 py-2 text-slate-200 hover:bg-white/10">
                        Cancel
                    </button>
                    <button type="submit" disabled={loading} className="flex-1 rounded-lg bg-indigo-500 px-4 py-2 font-semibold text-white hover:bg-indigo-400 disabled:opacity-60">
                        {loading ? 'Adding...' : 'Add seats'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};