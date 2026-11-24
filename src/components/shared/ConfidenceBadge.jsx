/**
 * ConfidenceBadge — displays extraction confidence score with plain-text category and percentage.
 *
 * Requirements:
 * - Displays only when confidence exists (returns null if null/undefined/NaN).
 * - Below 0.5: Low confidence (<50%) [danger/warning]
 * - 0.5 to 0.79: Medium confidence (50–79%) [warning]
 * - 0.8 and above: High confidence (>=80%) [success]
 * - Always includes plain text label and percentage, never color alone.
 *
 * @param {number|string|null} confidence - 0..1 or 0..100
 * @param {boolean} showPercentageFirst - e.g. "94% High Confidence" vs "High confidence (94%)"
 * @param {string} className
 */
export default function ConfidenceBadge({
    confidence,
    showPercentageFirst = false,
    className = '',
}) {
    if (confidence === null || confidence === undefined) return null;

    const numeric = typeof confidence === 'number' ? confidence : Number(confidence);
    if (Number.isNaN(numeric)) return null;

    // Normalize to 0..1
    const norm = numeric > 1 ? numeric / 100 : numeric;
    const pct = Math.round(norm * 100);

    let config;
    if (norm < 0.5) {
        config = {
            label: 'Low confidence',
            labelCap: 'Low Confidence',
            badgeClass: 'badge-soft-danger border border-danger-subtle',
            icon: 'bi-exclamation-triangle',
        };
    } else if (norm < 0.8) {
        config = {
            label: 'Medium confidence',
            labelCap: 'Medium Confidence',
            badgeClass: 'badge-soft-warning border border-warning-subtle',
            icon: 'bi-info-circle',
        };
    } else {
        config = {
            label: 'High confidence',
            labelCap: 'High Confidence',
            badgeClass: 'badge-soft-success border border-success-subtle',
            icon: 'bi-check-circle-fill',
        };
    }

    const text = showPercentageFirst
        ? `${pct}% ${config.labelCap}`
        : `${config.label} (${pct}%)`;

    return (
        <span
            className={`badge ${config.badgeClass} d-inline-flex align-items-center gap-1 fw-medium ${className}`}
            style={{ fontSize: '0.6875rem', padding: '0.2rem 0.5rem' }}
            title={`Extraction confidence: ${pct}%`}
        >
            <i className={`bi ${config.icon}`} style={{ fontSize: '0.6875rem' }} aria-hidden="true" />
            <span>{text}</span>
        </span>
    );
}
