export const AUTH_CONSTANTS = {
    MESSAGES: {
        REGISTERED: 'Registered successfully',
        LOGGED_IN: 'Logged in successfully',
        EMAIL_EXISTS: 'A user with this email already exists',
        INVALID_CREDENTIALS: 'Invalid email or password',
    },

    SELECT: {
        id: true,
        uuid: true,
        email: true,
        name: true,
        role: true,
        created_at: true,
    },

    SELECT_WITH_PASSWORD: {
        id: true,
        uuid: true,
        email: true,
        name: true,
        role: true,
        created_at: true,
        password: true,
    },
} as const;