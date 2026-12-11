import type { EventCategory } from '../types';

export const CATEGORIES: EventCategory[] = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'];

export const CATEGORY_META: Record<EventCategory, { label: string; emoji: string; badge: string; strip: string }> = {
    CONCERT: {
        label: 'Concert',
        emoji: '🎸',
        badge: 'bg-fuchsia-500/15 text-fuchsia-300',
        strip: 'from-fuchsia-600 to-purple-700',
    },
    CONFERENCE: {
        label: 'Conference',
        emoji: '💼',
        badge: 'bg-sky-500/15 text-sky-300',
        strip: 'from-sky-600 to-blue-700',
    },
    SPORTS: {
        label: 'Sports',
        emoji: '🏏',
        badge: 'bg-emerald-500/15 text-emerald-300',
        strip: 'from-emerald-600 to-teal-700',
    },
    THEATRE: {
        label: 'Theatre',
        emoji: '🎭',
        badge: 'bg-amber-500/15 text-amber-300',
        strip: 'from-amber-600 to-orange-700',
    },
};