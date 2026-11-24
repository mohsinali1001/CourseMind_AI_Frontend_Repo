/**
 * Formats date into human-friendly relative label matching Stitch design:
 * - "Today, 10:42 AM"
 * - "Yesterday, 3:15 PM"
 * - "Oct 21" (current year)
 * - "Oct 21, 2025" (older)
 */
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

    if (isToday) {
        return `Today, ${timeStr}`;
    }
    if (isYesterday) {
        return `Yesterday, ${timeStr}`;
    }

    if (date.getFullYear() === now.getFullYear()) {
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * ChatSessionItem - Individual session entry in the Chat History sidebar.
 * Displays title, timestamp, active highlight, and evidence indicators.
 */
export default function ChatSessionItem({
    session,
    isActive = false,
    isLoadingDetail = false,
    onSelect,
}) {
    const formattedDate = formatSessionDate(session.updated_at || session.created_at);
    const title = session.title || 'Untitled Session';

    // Evidence indicator determination
    const evidence = session.evidence_strength;
    let dotClass = 'bg-success';
    let evidenceText = 'Well supported';
    let evidenceTextColor = 'text-success';

    if (evidence === 'insufficient' || session.insufficient_evidence) {
        dotClass = 'bg-danger opacity-75';
        evidenceText = 'Limited evidence';
        evidenceTextColor = 'text-muted';
    } else if (evidence === 'partial') {
        dotClass = 'bg-warning';
        evidenceText = 'Partly supported';
        evidenceTextColor = 'text-warning-emphasis';
    }

    return (
        <article
            onClick={() => !isLoadingDetail && onSelect(session.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(session.id);
                }
            }}
            className={`session-history-item group position-relative d-flex flex-column p-2.5 rounded-3 cursor-pointer transition-all border text-start w-100 ${
                isActive
                    ? 'active-session-item bg-primary bg-opacity-10 border-primary border-opacity-25 shadow-2xs'
                    : 'bg-white border-light-subtle hover-bg-subtle'
            }`}
            title={title}
            aria-current={isActive ? 'true' : undefined}
            style={{ minHeight: '60px' }}
        >
            <div className="d-flex align-items-center justify-content-between gap-1 mb-1">
                <h3
                    className={`text-xs mb-0 text-truncate flex-grow-1 ${
                        isActive ? 'fw-bold text-dark' : 'fw-medium text-secondary'
                    }`}
                    style={{ fontSize: '13px' }}
                >
                    {title}
                </h3>

                {isLoadingDetail && isActive ? (
                    <span
                        className="spinner-border spinner-border-sm text-primary flex-shrink-0"
                        style={{ width: '0.75rem', height: '0.75rem' }}
                        aria-hidden="true"
                    />
                ) : evidence ? (
                    <span
                        className={`rounded-circle flex-shrink-0 ${dotClass}`}
                        style={{ width: 6, height: 6 }}
                        title={evidenceText}
                        aria-hidden="true"
                    />
                ) : null}
            </div>

            <div className="d-flex align-items-center justify-content-between text-2xs text-muted" style={{ fontSize: '11px' }}>
                <span>{formattedDate}</span>
                {evidence && (
                    <span className={`fw-medium ${evidenceTextColor}`}>
                        {evidenceText}
                    </span>
                )}
            </div>
        </article>
    );
}
