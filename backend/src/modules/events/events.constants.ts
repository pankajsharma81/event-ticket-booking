export const EVENTS_CONSTANTS = {
    MESSAGES: {
        CREATED: 'Event created successfully',
        UPDATED: 'Event updated successfully',
        DELETED: 'Event deleted successfully',
        FETCHED: 'Events fetched successfully',
        NOT_FOUND: 'Event not found',
        CODE_EXISTS: 'An event with this code already exists',
        PAST_DATE: 'Event date must be in the future',
    },
} as const;