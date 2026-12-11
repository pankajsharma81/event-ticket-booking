export const BOOKINGS_CONSTANTS = {
    MESSAGES: {
        BOOKED: 'Tickets booked successfully',
        CANCELLED: 'Booking cancelled successfully',
        FETCHED: 'Bookings fetched successfully',
        NOT_FOUND: 'Booking not found',
        INVALID_TICKETS: 'Tickets must be a whole number of at least 1',
        NOT_ENOUGH_SEATS: 'Not enough seats available',
        EVENT_STARTED: 'This event has already started',
        SEATS_TAKEN: 'Seats are no longer available, please try again',
        NOT_OWNER: 'You can only cancel your own bookings',
        ALREADY_CANCELLED: 'This booking is already cancelled',
        CANNOT_CANCEL_STARTED: 'A booking cannot be cancelled after the event has started',
        CANCEL_CONFLICT: 'This booking could not be cancelled, please try again',
    },
} as const;