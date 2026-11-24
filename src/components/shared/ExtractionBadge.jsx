/**
 * ExtractionBadge — displays whether an item was AI-extracted or manually created.
 *
 * @param {'ai' | 'manual' | string} origin
 * @param {'sm' | 'md'} size
 * @param {string} className
 */
export default function ExtractionBadge({ origin = 'manual', size = 'sm', className = '' }) {
    const isAi = origin === 'ai' || origin === 'ai_extracted';

    if (isAi) {
        return (
            <span
                className={`cm-ai-chip ${size === 'sm' ? 'py-0 px-2' : ''} ${className}`}
                style={size === 'sm' ? { fontSize: '0.625rem', height: 20 } : undefined}
                title="AI Extracted"
            >
                <i className="bi bi-stars me-1" aria-hidden="true" />
                AI
            </span>
        );
    }

    return (
        <span
            className={`badge badge-soft-neutral text-secondary fw-normal ${className}`}
            style={size === 'sm' ? { fontSize: '0.65rem', padding: '0.15rem 0.4rem' } : undefined}
            title="Manually created"
        >
            Manual
        </span>
    );
}
