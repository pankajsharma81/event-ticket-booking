import { useEffect, useState } from 'react';
import { BookModal } from '../components/BookModal';
import { EventCard } from '../components/EventCard';
import { EventFilters } from '../components/EventFilters';
import { api, getErrorMessage } from '../lib/api';
import { buildQuery, EMPTY_FILTERS } from '../lib/eventQuery';
import type { EventFilters as Filters } from '../lib/eventQuery';
import type { EventItem } from '../types';

const gridClass = 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-4 sm:gap-5';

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
        <div className="space-y-5 sm:space-y-6">
            <div>
                <h1 className="page-title">Upcoming events</h1>
                <p className="page-subtitle">Concerts, conferences, sports and theatre. Pick one and book.</p>
            </div>

            <EventFilters filters={filters} onChange={setFilters} />

            {notice && (
                <div role="status" className="alert-success flex items-start justify-between gap-3">
                    <span className="min-w-0 break-words">{notice}</span>
                    <button
                        onClick={() => setNotice('')}
                        aria-label="Dismiss"
                        className="-my-1 -mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-success-600/10"
                    >
                        ✕
                    </button>
                </div>
            )}

            {error && <p className="alert-error">{error}</p>}

            {loading ? (
                <div className={gridClass}>
                    {[1, 2, 3].map((n) => (
                        <div key={n} className="h-80 animate-pulse rounded-2xl bg-line/70" />
                    ))}
                </div>
            ) : events.length === 0 && !error ? (
                <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-4 py-14 text-center sm:py-16">
                    <p className="text-4xl" aria-hidden="true">
                        🎭
                    </p>
                    <p className="mt-3 font-semibold text-ink">No events match</p>
                    <p className="mt-1 text-sm text-muted">Clear a filter or try a different search.</p>
                </div>
            ) : (
                <div className={gridClass}>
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

            {selected && <BookModal event={selected} onClose={() => setSelected(null)} onBooked={handleBooked} />}
        </div>
    );
};

export default EventsPage;