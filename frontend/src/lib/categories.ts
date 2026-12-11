import type { EventCategory } from '../types';

export const CATEGORIES: EventCategory[] = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'];

export const CATEGORY_META: Record<EventCategory, { label: string; emoji: string; badge: string; strip: string }> = {
    CONCERT: {
        label: 'Concert',
        emoji: '🎸',
        badge: 'bg-fuchsia-50 text-fuchsia-700 ring-1 ring-inset ring-fuchsia-200',
        strip: 'from-fuchsia-100 to-violet-200',
    },
    CONFERENCE: {
        label: 'Conference',
        emoji: '💼',
        badge: 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200',
        strip: 'from-sky-100 to-indigo-200',
    },
    SPORTS: {
        label: 'Sports',
        emoji: '🏏',
        badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
        strip: 'from-emerald-100 to-teal-200',
    },
    THEATRE: {
        label: 'Theatre',
        emoji: '🎭',
        badge: 'bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200',
        strip: 'from-orange-100 to-rose-200',
    },
};