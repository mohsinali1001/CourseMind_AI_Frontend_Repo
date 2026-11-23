/**
 * Formats a duration in minutes into a concise, human-readable string.
 *
 * Examples:
 *   30  -> '30 min'
 *   60  -> '1 h'
 *   90  -> '1 h 30 min'
 *   120 -> '2 h'
 *
 * Handles zero and invalid values safely:
 *   0              -> '0 min'
 *   null/undefined -> ''
 *   negative/NaN   -> ''
 *
 * @param {number|string|null|undefined} minutes
 * @returns {string} Formatted duration or '' for invalid/missing input.
 */
export function formatMinutes(minutes) {
    if (minutes === null || minutes === undefined || minutes === '') return '';
    const num = Number(minutes);
    if (!Number.isFinite(num) || num < 0) return '';

    const totalMinutes = Math.round(num);
    if (totalMinutes === 0) return '0 min';

    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;

    if (hours === 0) {
        return `${mins} min`;
    }
    if (mins === 0) {
        return `${hours} h`;
    }
    return `${hours} h ${mins} min`;
}

export default formatMinutes;
