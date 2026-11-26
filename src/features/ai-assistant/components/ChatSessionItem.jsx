function formatSessionDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';

    const now = new Date();
    const isToday =
        date.getDate() === now.getDate() &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear();

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday =
        date.getDate() === yesterday.getDate() &&
        date.getMonth() === yesterday.getMonth() &&
        date.getFullYear() === yesterday.getFullYear();

    const timeStr = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

    if (isToday) return `Today, ${timeStr}`;
    if (isYesterday) return `Yesterday, ${timeStr}`;

    if (date.getFullYear() === now.getFullYear()) {
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * ChatSessionItem - Left-aligned session card for desktop rail and mobile Offcanvas drawer.
 */
export default function ChatSessionItem({
    session,
    isActive = false,
    isLoadingDetail = false,
    onSelect,
}) {
    const formattedDate = formatSessionDate(session.updated_at || session.created_at);
    const title = session.title || 'Untitled Session';

    const evidence = session.evidence_strength;
    let dotColor = '#10b981';
    if (evidence === 'insufficient' || session.insufficient_evidence) {
        dotColor = '#ef4444';
    } else if (evidence === 'partial') {
        dotColor = '#f59e0b';
    }

    return (
        <button
            type="button"
            onClick={() => !isLoadingDetail && onSelect(session.id)}
            className={`cm-session-item ${isActive ? 'cm-session-item--active' : ''}`}
            title={title}
            aria-current={isActive ? 'true' : undefined}
        >
            <div className="d-flex align-items-start justify-content-between gap-2 w-100">
                <h4 className="cm-session-title">{title}</h4>
                {isLoadingDetail && isActive ? (
                    <span
                        className="spinner-border spinner-border-sm text-primary flex-shrink-0 mt-0.5"
                        style={{ width: '0.75rem', height: '0.75rem' }}
                        aria-hidden="true"
                    />
                ) : evidence ? (
                    <span
                        className="rounded-circle flex-shrink-0 mt-1"
                        style={{ width: 6, height: 6, backgroundColor: dotColor }}
                        aria-hidden="true"
                    />
                ) : null}
            </div>

            <span className="cm-session-date">{formattedDate}</span>
        </button>
    );
}
