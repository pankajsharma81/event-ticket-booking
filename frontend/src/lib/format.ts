const currency = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
});

const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export const formatPrice = (value: string | number) => currency.format(Number(value));

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));

export const hasStarted = (iso: string) => new Date(iso).getTime() <= Date.now();