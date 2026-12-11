import { useEffect, useState } from 'react';
import { BookModal } from '../components/BookModal';
import { EventCard } from '../components/EventCard';
import { EventFilters } from '../components/EventFilters';
import { api, getErrorMessage } from '../lib/api';
import { buildQuery, EMPTY_FILTERS } from '../lib/eventQuery';
import type { EventFilters as Filters } from '../lib/eventQuery';
import type { EventItem } from '../types';

const EventsPage = () => {
    const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
    const [events, setEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selected, setSelected] = useState<EventItem | null>(null);
    const [notice, setNotice] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let cancelled = false;

        const timer = setTimeout(async () => {
            const query = buildQuery(filters);
            try {
                const data = await api.get<EventItem[]>(query ? `/events/search?${query}` : '/events');
                if (!cancelled) {
                    setEvents(data);
                    setError('');
                }
            } catch (err) {
                if (!cancelled) setError(getErrorMessage(err));
            } finally {
                if (!cancelled) setLoading(false);
            }
        }, 300);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [filters, reloadKey]);

    const handleBooked = (tickets: number) => {
        setNotice(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${selected?.name}.`);
        setSelected(null);
        setReloadKey((k) => k + 1);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Upcoming events</h1>
                <p className="mt-1 text-slate-400">Find something great and book your tickets.</p>
            </div>

            <EventFilters filters={filters} onChange={setFilters} />

            {notice && (
                <div className="flex items-center justify-between rounded-lg bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                    <span>{notice}</span>
                    <button onClick={() => setNotice('')} className="text-emerald-300 hover:text-white">
                        ✕
                    </button>
                </div>
            )}

            {error && <p className="rounded-lg bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

            {loading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map((n) => (
                        <div key={n} className="h-64 animate-pulse rounded-2xl bg-slate-900" />
                    ))}
                </div>
            ) : events.length === 0 && !error ? (
                <div className="rounded-2xl border border-dashed border-white/10 py-16 text-center text-slate-400">
                    No events found. Try changing your filters.
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {events.map((event) => (
                        <EventCard
                            key={event.uuid}
                            event={event}
                            onBook={(e) => {
                                setNotice('');
                                setSelected(e);
                            }}
                        />
                    ))}
                </div>
            )}

            {selected && (
                <BookModal event={selected} onClose={() => setSelected(null)} onBooked={handleBooked} />
            )}
        </div>
    );
};

export default EventsPage;