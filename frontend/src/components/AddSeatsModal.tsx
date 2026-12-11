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
                <Field
                    label="Seats to add"
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    value={seats}
                    onChange={(e) => setSeats(e.target.value)}
                    required
                />
                {error && (
                    <p role="alert" className="alert-error">
                        {error}
                    </p>
                )}
                <div className="flex flex-col-reverse gap-3 sm:flex-row">
                    <button type="button" onClick={onClose} className="btn btn-ghost sm:flex-1">
                        Cancel
                    </button>
                    <button type="submit" disabled={loading} className="btn btn-primary sm:flex-1">
                        {loading ? 'Adding...' : 'Add seats'}
                    </button>
                </div>
            </form>
        </Modal>
    );
};