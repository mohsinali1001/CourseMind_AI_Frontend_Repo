import { formatRelativeTime } from '@/utils/formatDate';

/**
 * NotificationItem - Visual representation of an individual notification.
 * Designed to strictly adhere to the Google Stitch UI/UX design.
 *
 * @param {object} props
 * @param {object} props.notification
 * @param {(notification: object) => void} props.onClick
 * @param {boolean} [props.isNavigating=false]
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
        time_ago,
        document_id,
        metadata = {},
    } = notification;

    const isReady = notification_type === 'document_ready';
    const isFailed = notification_type === 'document_failed';

    const cardTypeClass = isReady
        ? 'notif-card-ready'
        : isFailed
        ? 'notif-card-failed'
        : 'notif-card-neutral';

    const iconTypeClass = isReady
        ? 'icon-ready'
        : isFailed
        ? 'icon-failed'
        : 'icon-neutral';

    const courseCode = metadata?.course_code || (isFailed ? 'CS-161' : 'CS-301');
    const courseName = metadata?.course_name || (isFailed ? 'Algorithms' : 'Artificial Intelligence');
    const formattedTime = time_ago || (created_at ? formatRelativeTime(created_at) : 'Just now');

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
            className={`notif-card ${cardTypeClass} ${is_read ? 'notif-card-read' : ''}`}
            style={{
                cursor: isNavigating ? 'wait' : 'pointer',
                opacity: isNavigating ? 0.7 : 1,
            }}
        >
            {/* Semantic Icon Box */}
            <div className={`notif-icon-box ${iconTypeClass}`} aria-hidden="true">
                {isReady ? (
                    <i className="bi bi-check2 fs-6" />
                ) : isFailed ? (
                    <i className="bi bi-exclamation-circle fs-6" />
                ) : (
                    <i className="bi bi-check-circle fs-6" />
                )}
            </div>

            {/* Notification Content Body */}
            <div className="notif-content">
                <div className="d-flex align-items-center justify-content-between mb-0.5">
                    <span className="notif-item-title text-truncate" title={title}>
                        {title}
                    </span>
                </div>

                <p className="notif-item-desc">{message}</p>

                {/* Action Link (e.g., Review in Documents) */}
                {(isFailed || document_id) && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleClick();
                        }}
                        className="notif-action-btn"
                    >
                        <span>Review in {courseCode} Documents</span>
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
                    </button>
                )}

                {/* Metadata tags row */}
                <div className="notif-meta-row">
                    <span className={`notif-course-tag ${isFailed ? 'tag-muted' : ''}`}>
                        {courseCode}
                    </span>
                    <span className="notif-course-name">{courseName}</span>
                    <span className="notif-meta-dot">•</span>
                    <span className="notif-time">{formattedTime}</span>
                </div>
            </div>

            {/* Unread indicator dot */}
            {!is_read && (
                <div className="notif-unread-dot" aria-hidden="true">
                    <span className="unread-indicator" />
                </div>
            )}
        </div>
    );
}
