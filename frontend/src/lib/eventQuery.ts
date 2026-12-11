export interface EventFilters {
    name: string;
    venue: string;
    category: string;
    from: string;
    to: string;
    minPrice: string;
    maxPrice: string;
}

export const EMPTY_FILTERS: EventFilters = {
    name: '',
    venue: '',
    category: '',
    from: '',
    to: '',
    minPrice: '',
    maxPrice: '',
};

export const hasActiveFilters = (filters: EventFilters) =>
    Object.values(filters).some((value) => value.trim() !== '');

export const buildQuery = (filters: EventFilters): string => {
    const params = new URLSearchParams();

    if (filters.name.trim()) params.set('name', filters.name.trim());
    if (filters.venue.trim()) params.set('venue', filters.venue.trim());
    if (filters.category) params.set('category', filters.category);
    if (filters.from) params.set('from', new Date(`${filters.from}T00:00:00`).toISOString());
    if (filters.to) params.set('to', new Date(`${filters.to}T23:59:59`).toISOString());
    if (filters.minPrice.trim()) params.set('minPrice', filters.minPrice.trim());
    if (filters.maxPrice.trim()) params.set('maxPrice', filters.maxPrice.trim());

    return params.toString();
};