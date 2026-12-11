import { CATEGORIES, CATEGORY_META } from '../lib/categories';
import { EMPTY_FILTERS, hasActiveFilters } from '../lib/eventQuery';
import type { EventFilters as Filters } from '../lib/eventQuery';

interface EventFiltersProps {
    filters: Filters;
    onChange: (filters: Filters) => void;
}

const inputClass =
    'w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40';

export const EventFilters = ({ filters, onChange }: EventFiltersProps) => {
    const set = (key: keyof Filters, value: string) => onChange({ ...filters, [key]: value });

    return (
        <section className="rounded-2xl border border-white/10 bg-slate-900 p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input
                    className={inputClass}
                    placeholder="Search by name"
                    value={filters.name}
                    onChange={(e) => set('name', e.target.value)}
                />
                <input
                    className={inputClass}
                    placeholder="Venue"
                    value={filters.venue}
                    onChange={(e) => set('venue', e.target.value)}
                />
                <select
                    className={inputClass}
                    value={filters.category}
                    onChange={(e) => set('category', e.target.value)}
                >
                    <option value="">All categories</option>
                    {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                            {CATEGORY_META[c].label}
                        </option>
                    ))}
                </select>
                <div className="grid grid-cols-2 gap-3">
                    <input
                        className={inputClass}
                        type="number"
                        min="0"
                        placeholder="Min price"
                        value={filters.minPrice}
                        onChange={(e) => set('minPrice', e.target.value)}
                    />
                    <input
                        className={inputClass}
                        type="number"
                        min="0"
                        placeholder="Max price"
                        value={filters.maxPrice}
                        onChange={(e) => set('maxPrice', e.target.value)}
                    />
                </div>
                <label className="text-xs text-slate-400">
                    From
                    <input
                        className={`${inputClass} mt-1`}
                        type="date"
                        value={filters.from}
                        onChange={(e) => set('from', e.target.value)}
                    />
                </label>
                <label className="text-xs text-slate-400">
                    To
                    <input
                        className={`${inputClass} mt-1`}
                        type="date"
                        value={filters.to}
                        onChange={(e) => set('to', e.target.value)}
                    />
                </label>
                <div className="flex items-end sm:col-span-2">
                    {hasActiveFilters(filters) && (
                        <button
                            onClick={() => onChange(EMPTY_FILTERS)}
                            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10"
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
};