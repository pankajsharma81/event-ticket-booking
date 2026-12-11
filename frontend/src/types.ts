export type Role = 'ADMIN' | 'USER';
export type EventCategory = 'CONCERT' | 'CONFERENCE' | 'SPORTS' | 'THEATRE';
export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface User {
    id: number;
    uuid: string;
    email: string;
    name: string;
    role: Role;
    created_at: string;
}

export interface AuthResult {
    user: User;
    token: string;
}

export interface EventItem {
    uuid: string;
    code: string;
    name: string;
    venue: string;
    category: EventCategory;
    event_date: string;
    ticket_price: string;
    seats_available: number;
}

export interface Booking {
    uuid: string;
    tickets: number;
    total_price: string;
    status: BookingStatus;
    booked_at: string;
    cancelled_at: string | null;
    event: EventItem;
}