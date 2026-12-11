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

export const formatDay = (iso: string) => new Date(iso).getDate();

export const formatMonth = (iso: string) => new Date(iso).toLocaleString('en-IN', { month: 'short' });

export const formatWeekdayTime = (iso: string) =>
    new Date(iso).toLocaleString('en-IN', { weekday: 'short', hour: 'numeric', minute: '2-digit' });