const dateFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
});

const relativeFormatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

const RELATIVE_UNITS = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['week', 604_800],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
];

function toDate(value) {
    if (!value) return null;
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

/** "Oct 24, 2025" */
export function formatDate(value) {
    const date = toDate(value);
    return date ? dateFormatter.format(date) : '';
}

/** "2 days ago", "yesterday", "Just now" */
export function formatRelativeTime(value) {
    const date = toDate(value);
    if (!date) return '';

    const seconds = Math.round((date.getTime() - Date.now()) / 1000);
    const absolute = Math.abs(seconds);
    if (absolute < 60) return 'Just now';

    for (const [unit, size] of RELATIVE_UNITS) {
        if (absolute >= size) return relativeFormatter.format(Math.round(seconds / size), unit);
    }
    return '';
}