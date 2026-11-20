/**
 * Exam dates are calendar dates (no time, no timezone). They are handled as
 * "YYYY-MM-DD" strings and never passed through `new Date('YYYY-MM-DD')`,
 * which would shift the day for users west of UTC.
 */

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 86_400_000;

const examDateFormatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
});

/** Same rule as the backend: correct format AND a real calendar date (no 2026-02-30). */
export function isRealDateString(value) {
    if (typeof value !== 'string' || !DATE_ONLY.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function isDateOnlyFormat(value) {
    return typeof value === 'string' && DATE_ONLY.test(value);
}

/** Accepts "2026-12-01" or an ISO timestamp and returns "2026-12-01", or null. */
export function toDateOnly(value) {
    if (typeof value !== 'string' || value.length < 10) return null;
    const head = value.slice(0, 10);
    return isRealDateString(head) ? head : null;
}

/** Whole calendar days from today (local) to the date. Negative when it has passed. */
export function getDaysUntil(value, today = new Date()) {
    const dateOnly = toDateOnly(value);
    if (!dateOnly) return null;

    const [year, month, day] = dateOnly.split('-').map(Number);
    const target = Date.UTC(year, month - 1, day);
    const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    return Math.round((target - now) / MS_PER_DAY);
}

/** "Saturday, Nov 14, 2026" */
export function formatExamDate(value) {
    const dateOnly = toDateOnly(value);
    if (!dateOnly) return '';
    const [year, month, day] = dateOnly.split('-').map(Number);
    return examDateFormatter.format(new Date(year, month - 1, day));
}

/**
 * Countdown for the overview and header.
 * Uses `daysToExam` (sent by the AI stats view) when it is a number, otherwise computes it.
 *
 * @returns {null | { daysLeft: number, label: string, variant: string, isPast: boolean }}
 */
export function getExamCountdown(examDate, daysToExam) {
    const daysLeft = Number.isFinite(daysToExam) ? daysToExam : getDaysUntil(examDate);
    if (daysLeft === null) return null;

    if (daysLeft < 0) return { daysLeft, label: 'Exam passed', variant: 'neutral', isPast: true };
    if (daysLeft === 0) return { daysLeft, label: 'Exam today', variant: 'danger', isPast: false };

    const label = `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`;
    const variant = daysLeft <= 7 ? 'danger' : daysLeft <= 21 ? 'warning' : 'primary';
    return { daysLeft, label, variant, isPast: false };
}
