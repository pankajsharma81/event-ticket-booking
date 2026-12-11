import { useState } from 'react';
import { CATEGORIES, CATEGORY_META } from '../lib/categories';
import { EMPTY_FILTERS, hasActiveFilters } from '../lib/eventQuery';
import type { EventFilters as Filters } from '../lib/eventQuery';

interface EventFiltersProps {
    filters: Filters;
    onChange: (filters: Filters) => void;
}

const labelClass = 'block text-xs font-semibold text-muted';

export const EventFilters = ({ filters, onChange }: EventFiltersProps) => {
    const [open, setOpen] = useState(false);
    const set = (key: keyof Filters, value: string) => onChange({ ...filters, [key]: value });
    const activeCount = Object.values(filters).filter((v) => v.trim() !== '').length;

    return (
        <section className="card p-3 sm:p-4">
            <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-faint"
                    >
                        🔍
                    </span>
                    <input
                        className="input pl-10"
                        placeholder="Search events by name"
                        aria-label="Search by name"
                        value={filters.name}
                        onChange={(e) => set('name', e.target.value)}
                    />
                </div>
                <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpen((o) => !o)}
                    className="btn btn-ghost shrink-0 md:hidden"
                >
                    Filters
                    {activeCount > 0 && (
                        <span className="ml-2 rounded-full bg-brand-600 px-1.5 text-xs font-bold text-white">
                            {activeCount}
                        </span>
                    )}
                </button>
            </div>

            <div
                className={`${open ? 'grid' : 'hidden'} mt-3 grid-cols-2 gap-3 border-t border-line pt-3 md:grid md:grid-cols-6`}
            >
                <label className={`${labelClass} col-span-2 md:col-span-2`}>
                    Venue
                    <input
                        className="input mt-1"
                        placeholder="Any venue"
                        value={filters.venue}
                        onChange={(e) => set('venue', e.target.value)}
                    />
                </label>
                <label className={`${labelClass} col-span-2 md:col-span-2`}>
                    Category
                    <select
                        className="input mt-1"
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
                </label>
                <label className={`${labelClass} md:col-span-1`}>
                    Min price
                    <input
                        className="input mt-1"
                        type="number"
                        min="0"
                        placeholder="0"
                        value={filters.minPrice}
                        onChange={(e) => set('minPrice', e.target.value)}
                    />
                </label>
                <label className={`${labelClass} md:col-span-1`}>
                    Max price
                    <input
                        className="input mt-1"
                        type="number"
                        min="0"
                        placeholder="Any"
                        value={filters.maxPrice}
                        onChange={(e) => set('maxPrice', e.target.value)}
                    />
                </label>
                <label className={`${labelClass} md:col-span-2`}>
                    From
                    <input
                        className="input mt-1"
                        type="date"
                        value={filters.from}
                        onChange={(e) => set('from', e.target.value)}
                    />
                </label>
                <label className={`${labelClass} md:col-span-2`}>
                    To
                    <input
                        className="input mt-1"
                        type="date"
                        value={filters.to}
                        onChange={(e) => set('to', e.target.value)}
                    />
                </label>
                <div className="col-span-2 flex items-end md:col-span-2">
                    {hasActiveFilters(filters) && (
                        <button type="button" onClick={() => onChange(EMPTY_FILTERS)} className="btn btn-ghost w-full">
                            Clear filters
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
};