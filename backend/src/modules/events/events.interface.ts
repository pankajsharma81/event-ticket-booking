export type EventCategory = 'CONCERT' | 'CONFERENCE' | 'SPORTS' | 'THEATRE';

export interface CreateEventData {
    code: string;
    name: string;
    venue: string;
    category: EventCategory;
    event_date: Date;
    ticket_price: number;
    seats_available: number;
}

export type UpdateEventData = Partial<CreateEventData>;