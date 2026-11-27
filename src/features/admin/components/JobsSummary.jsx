/**
 * Format an ISO timestamp into a concise relative age string (e.g. "4m ago", "2h 15m ago").
 */
export function formatRelativeAge(isoString) {
    if (!isoString) return null;
    const timestamp = Date.parse(isoString);
    if (Number.isNaN(timestamp)) return null;

    const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSeconds < 60) return `${diffSeconds}s ago`;
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    const remainingMinutes = diffMinutes % 60;
    if (diffHours < 24) {
        return remainingMinutes > 0 ? `${diffHours}h ${remainingMinutes}m ago` : `${diffHours}h ago`;
    }
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
}

/**
 * JobsSummary - 4-column KPI grid displaying real processing_jobs queue counts.
 */
export default function JobsSummary({ queue, isLoading = false }) {
    if (isLoading) {
        return (
            <div className="admin-stats-grid" aria-busy="true" aria-label="Loading job queue summary">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="admin-stat-card placeholder-glow">
                        <span className="placeholder col-6 mb-2 rounded" style={{ height: 14 }} />
                        <span className="placeholder col-4 mb-3 rounded" style={{ height: 30 }} />
                        <span className="placeholder col-8 rounded" style={{ height: 14 }} />
                    </div>
                ))}
            </div>
        );
    }

    const queued = Number(queue?.queued ?? 0);
    const processing = Number(queue?.processing ?? 0);
    const completed = Number(queue?.completed ?? 0);
    const failed = Number(queue?.failed ?? 0);
    const oldestAge = formatRelativeAge(queue?.oldest_queued_at);

    const cards = [
        {
            label: 'Queued Jobs',
            value: queued,
            subtext: oldestAge ? `Oldest queued ${oldestAge}` : 'Awaiting worker pickup',
            badge: queued > 0 ? 'Pending' : 'Empty',
            badgeVariant: queued > 0 ? 'warning' : 'neutral',
            icon: 'bi-hourglass-split',
            iconVariant: 'primary',
            highlightDanger: false,
        },
        {
            label: 'Processing',
            value: processing,
            subtext: 'Active worker tasks',
            badge: processing > 0 ? 'Running' : 'Idle',
            badgeVariant: processing > 0 ? 'blue' : 'neutral',
            icon: 'bi-cpu',
            iconVariant: 'blue',
            highlightDanger: false,
        },
        {
            label: 'Completed',
            value: completed,
            subtext: 'Processed successfully',
            badge: 'Healthy',
            badgeVariant: 'success',
            icon: 'bi-check2-circle',
            iconVariant: 'violet',
            highlightDanger: false,
        },
        {
            label: 'Failed',
            value: failed,
            subtext: failed > 0 ? 'Requires inspection' : 'No failed jobs in queue',
            badge: failed > 0 ? 'Attention' : 'Clear',
            badgeVariant: failed > 0 ? 'danger' : 'success',
            icon: 'bi-exclamation-triangle',
            iconVariant: 'pink',
            highlightDanger: failed > 0,
        },
    ];

    return (
        <div className="admin-stats-grid">
            {cards.map((card) => (
                <div
                    key={card.label}
                    className={`admin-stat-card ${card.highlightDanger ? 'admin-stat-card--danger' : ''}`}
                >
                    <div>
                        <div className="d-flex align-items-center justify-content-between gap-2">
                            <span className="admin-stat-card__eyebrow">{card.label}</span>
                            <div className={`icon-tile icon-tile--${card.iconVariant} admin-stat-card__icon`}>
                                <i className={`bi ${card.icon}`} aria-hidden="true" />
                            </div>
                        </div>

                        <div className="admin-stat-card__value">
                            {card.value.toLocaleString()}
                        </div>
                    </div>

                    <div className="admin-stat-card__footer">
                        <span className="admin-stat-card__helper text-truncate">{card.subtext}</span>
                        <span className={`badge badge-soft-${card.badgeVariant} admin-stat-card__pill`}>
                            {card.badge}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}
