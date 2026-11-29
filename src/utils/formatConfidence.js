/**
 * Normalizes a 0..1 (or 0..100) confidence score to a finite 0..1 number, or null.
 */
export function normalizeConfidence(confidence) {
    if (confidence === null || confidence === undefined || confidence === '') return null;
    const numeric = typeof confidence === 'number' ? confidence : Number(confidence);
    if (!Number.isFinite(numeric)) return null;
    const normalized = numeric > 1 ? numeric / 100 : numeric;
    return Math.min(1, Math.max(0, normalized));
}

/**
 * Formats a confidence score as a rounded percentage string (e.g. 0.8123 -> '81%').
 */
export function formatConfidencePercent(confidence) {
    const normalized = normalizeConfidence(confidence);
    if (normalized === null) return null;
    return `${Math.round(normalized * 100)}%`;
}

/**
 * Maps a confidence score to a plain-text tier ('High', 'Medium', or 'Low'), or null.
 */
export function getConfidenceTier(confidence) {
    const normalized = normalizeConfidence(confidence);
    if (normalized === null) return null;
    if (normalized > 0.8) return 'High';
    if (normalized > 0.5) return 'Medium';
    return 'Low';
}

/**
 * Returns normalized value, percentage string, and text tier for accessible badges.
 */
export function formatConfidence(confidence) {
    const normalized = normalizeConfidence(confidence);
    if (normalized === null) return null;
    const percent = `${Math.round(normalized * 100)}%`;
    const tier = getConfidenceTier(normalized);
    return {
        value: normalized,
        percent,
        tier,
        label: `${tier} (${percent})`,
    };
}
