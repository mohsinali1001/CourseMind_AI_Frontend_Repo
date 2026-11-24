/**
 * EvidenceBadge — displays retrieval evidence strength on assistant responses.
 *
 * Values:
 *  - strong: "Well supported" (emerald)
 *  - partial: "Partly supported" (info/blue)
 *  - insufficient: "Not enough evidence" (amber/warning)
 *
 * Tooltip: "A guide based on how closely your material matches. It is not an absolute fact check."
 */
export default function EvidenceBadge({
    evidenceStrength = 'strong',
    insufficientEvidence = false,
    className = '',
}) {
    const isInsufficient = insufficientEvidence || evidenceStrength === 'insufficient';
    const isStrong = !isInsufficient && evidenceStrength === 'strong';

    let config;
    if (isInsufficient) {
        config = {
            label: 'Not enough evidence',
            icon: 'bi-exclamation-triangle-fill',
            badgeClass: 'badge-soft-warning border border-warning-subtle text-amber-900',
        };
    } else if (isStrong) {
        config = {
            label: 'Well supported',
            icon: 'bi-patch-check-fill',
            badgeClass: 'badge-soft-success border border-success-subtle text-emerald-800',
        };
    } else {
        // partial
        config = {
            label: 'Partly supported',
            icon: 'bi-info-circle-fill',
            badgeClass: 'badge-soft-info border border-info-subtle text-blue-800',
        };
    }

    const tooltipText =
        'A guide based on how closely your material matches. It is not an absolute fact check.';

    return (
        <span
            className={`badge rounded-pill text-2xs px-2.5 py-1 d-inline-flex align-items-center gap-1.5 fw-semibold ${config.badgeClass} ${className}`}
            title={tooltipText}
            aria-label={`Evidence rating: ${config.label}. ${tooltipText}`}
        >
            <i className={`bi ${config.icon}`} style={{ fontSize: '0.75rem' }} aria-hidden="true" />
            <span>{config.label}</span>
        </span>
    );
}
