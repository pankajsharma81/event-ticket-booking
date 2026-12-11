export const hasStarted = (date: Date, now: Date = new Date()): boolean => {
    return date.getTime() <= now.getTime();
};