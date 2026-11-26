import { formatRelativeTime } from '@/utils/formatDate';

/**
 * NotificationItem - Live notification row with semantic icon tile,
 * message, optional Documents deep-link cue, timestamp, and unread indicator.
 */
export default function NotificationItem({
    notification,
    onClick,
    isNavigating = false,
}) {
    const {
        notification_type,
        title,
        message,
        is_read,
        created_at,
        document_id,
        metadata = {},
    } = notification;

    const isReady = notification_type === 'document_ready';
    const isFailed = notification_type === 'document_failed';
    const resolvedDocumentId = document_id ?? metadata?.document_id;

    const iconTypeClass = isReady
        ? 'is-ready'
        : isFailed
        ? 'is-failed'
        : 'is-neutral';

    const formattedTime = created_at ? formatRelativeTime(created_at) : 'Just now';

    const handleClick = () => {
        if (isNavigating) return;
        onClick?.(notification);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
        }
    };

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            className={`notif-item ${is_read ? 'is-read' : 'is-unread'}`}
            style={{
                cursor: isNavigating ? 'wait' : 'pointer',
                opacity: isNavigating ? 0.72 : 1,
            }}
        >
            {/* Semantic Icon Tile */}
            <div className={`notif-item__icon ${iconTypeClass}`} aria-hidden="true">
                {isReady ? (
                    <i className="bi bi-check2-circle" />
                ) : isFailed ? (
                    <i className="bi bi-exclamation-circle" />
                ) : (
                    <i className="bi bi-bell" />
                )}
            </div>

            {/* Middle Content */}
            <div className="notif-item__content">
                <div className={`notif-item__title ${is_read ? 'is-read' : ''}`}>
                    {title || 'Notification'}
                </div>

                {message && <p className="notif-item__message">{message}</p>}

                {resolvedDocumentId && (
                    <div className="notif-item__cue">
                        <span>Open in Documents</span>
                        {isNavigating ? (
                            <span
                                className="spinner-border spinner-border-sm"
                                style={{ width: 10, height: 10, borderWidth: 1.5 }}
                                role="status"
                                aria-hidden="true"
                            />
                        ) : (
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        )}
                    </div>
                )}

                <div className="notif-item__time">{formattedTime}</div>
            </div>

            {/* Right Unread Dot */}
            {!is_read && (
                <span
                    className="notif-item__unread-dot"
                    aria-label="Unread notification"
                />
            )}
        </div>
    );
}
