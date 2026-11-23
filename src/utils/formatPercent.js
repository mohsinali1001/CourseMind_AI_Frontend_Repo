/**
 * Formats a numeric value as a percentage string (e.g. 50 -> '50%', 42.5 -> '42.5%').
 *
 * Requirements:
 * - Format percentage values consistently.
 * - Handle decimal values.
 * - Handle zero correctly (0 -> '0%').
 * - Handle null and undefined safely without throwing.
 * - Do not silently produce NaN or Infinity.
 *
 * @param {number|string|null|undefined} value - Numeric percentage (0-100).
 * @param {object} [options]
 * @param {number} [options.decimals] - Optional fixed fraction digits.
 * @param {string} [options.fallback=''] - Fallback string for null, undefined, or invalid inputs.
 * @returns {string} Formatted percentage or fallback string.
 */
export function formatPercent(value, { decimals, fallback = '' } = {}) {
    if (value === null || value === undefined || value === '') return fallback;
    const num = Number(value);
    if (!Number.isFinite(num)) return fallback;

    if (decimals !== undefined && Number.isInteger(decimals) && decimals >= 0) {
        return `${num.toFixed(decimals)}%`;
    }

    // Default formatting: integer if whole number, up to 2 decimal places otherwise
    const rounded = Number(num.toFixed(2));
    return `${rounded}%`;
}

export default formatPercent;
