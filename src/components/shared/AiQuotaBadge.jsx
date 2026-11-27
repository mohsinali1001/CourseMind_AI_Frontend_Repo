import { useAiQuota } from '@/hooks/useAiQuota';

/**
 * AiQuotaBadge - Displays remaining daily AI requests when the backend exposes
 * X-AI-Requests-Remaining. Returns null when remaining is unknown (pre-Stage B2).
 *
 * @param {object} props
 * @param {boolean} [props.compact=false] - Tighter padding for compact navbar viewports
 * @param {string} [props.className=''] - Optional extra utility classes
 */
export default function AiQuotaBadge({ compact = false, className = '' }) {
    const remaining = useAiQuota();

    if (typeof remaining !== 'number' || Number.isNaN(remaining)) {
        return null;
    }

    let tierClass = 'cm-quota-badge--normal';
    let iconClass = 'bi-lightning-charge-fill';
    let tooltip = 'Remaining daily AI requests.';
    let label = `AI requests left today: ${remaining}`;

    if (remaining <= 0) {
        tierClass = 'cm-quota-badge--exhausted';
        iconClass = 'bi-lock-fill';
        tooltip = 'Daily AI request limit reached. Metered AI actions are disabled until daily reset.';
        label = 'AI requests left today: 0';
    } else if (remaining < 10) {
        tierClass = 'cm-quota-badge--low';
        iconClass = 'bi-exclamation-triangle-fill';
        tooltip = 'Running low on daily AI requests.';
    }

    return (
        <span
            className={`cm-quota-badge ${tierClass} ${compact ? 'cm-quota-badge--compact' : ''} ${className}`.trim()}
            title={tooltip}
            aria-label={label}
        >
            <i className={`bi ${iconClass}`} aria-hidden="true" />
            <span>{label}</span>
        </span>
    );
}
