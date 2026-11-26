import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useNotifications } from '../hooks/useNotifications';
import { useMarkNotificationRead } from '../hooks/useMarkNotificationRead';
import NotificationItem from './NotificationItem';
import { documentService } from '@/features/documents/services/document.service';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * NotificationBell - Live navbar notification bell with 30s polling,
 * optimistic mark-as-read, and deep-link navigation to course documents.
 */
export default function NotificationBell() {
    const [isOpen, setIsOpen] = useState(false);
    const [navigatingId, setNavigatingId] = useState(null);

    const containerRef = useRef(null);
    const navigate = useNavigate();

    const {
        notifications = [],
        unreadCount = 0,
        isLoading,
        isFetching,
        isError,
        refetch,
    } = useNotifications();

    const markReadMutation = useMarkNotificationRead();

    // Close popover on outside click
    useEffect(() => {
        function handleClickOutside(event) {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    // Close on Escape key
    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === 'Escape' && isOpen) {
                setIsOpen(false);
            }
        }

        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
        }
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    const handleNotificationClick = async (notification) => {
        if (!notification || navigatingId) return;

        if (!notification.is_read) {
            markReadMutation.mutate(notification.id);
        }

        const documentId = notification.document_id ?? notification.metadata?.document_id;
        if (!documentId) {
            return;
        }

        setNavigatingId(notification.id);
        try {
            const doc = await documentService.getById(documentId);
            if (doc?.course_id) {
                setIsOpen(false);
                navigate(coursePath(doc.course_id, COURSE_TAB.DOCUMENTS));
            } else {
                toast.error('Course workspace for this document could not be located.');
            }
        } catch (err) {
            if (err?.response?.status === 404) {
                toast.error('The document related to this notification was deleted.');
            } else {
                const message = getErrorMessage(err, 'Failed to navigate to document course.');
                toast.error(message);
            }
        } finally {
            setNavigatingId(null);
        }
    };

    const badgeLabel = unreadCount > 9 ? '9+' : unreadCount;

    return (
        <div className="position-relative" ref={containerRef} id="notifications-widget-wrapper">
            {/* Bell Trigger Button */}
            <button
                type="button"
                id="notif-bell-btn"
                onClick={() => setIsOpen((prev) => !prev)}
                className={`btn btn-sm p-2 rounded-3 text-dark position-relative d-flex align-items-center justify-content-center border-0 shadow-none transition-colors ${
                    isOpen ? 'bg-light' : 'hover-bg-light'
                }`}
                aria-expanded={isOpen}
                aria-haspopup="true"
                aria-label={
                    unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'
                }
                title={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'}
            >
                <i
                    className={`bi ${
                        unreadCount > 0 || isOpen ? 'bi-bell-fill text-primary' : 'bi-bell text-secondary'
                    } fs-5`}
                    aria-hidden="true"
                />

                {/* Unread Counter Badge */}
                {unreadCount > 0 && (
                    <span
                        id="notif-badge-pill"
                        className="notif-trigger-badge"
                    >
                        {badgeLabel}
                    </span>
                )}
            </button>

            {/* Notifications Popover Dropdown */}
            {isOpen && (
                <div
                    className="notifications-popover"
                    id="notif-popover"
                    role="region"
                    aria-label="Notifications"
                >
                    {/* Header */}
                    <div className="notif-header">
                        <div className="d-flex align-items-center gap-2 min-w-0">
                            <h3 className="notif-title">Notifications</h3>
                            {unreadCount > 0 && (
                                <span className="notif-unread-pill" id="notif-unread-count-pill">
                                    {unreadCount} unread
                                </span>
                            )}
                        </div>

                        <div className="d-flex align-items-center gap-1.5 flex-shrink-0">
                            <button
                                type="button"
                                onClick={() => refetch()}
                                disabled={isFetching}
                                className="notif-icon-btn"
                                aria-label="Refresh notifications"
                                title="Refresh notifications"
                            >
                                <i
                                    className={`bi bi-arrow-repeat ${isFetching ? 'spin' : ''}`}
                                    aria-hidden="true"
                                />
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                className="notif-icon-btn"
                                aria-label="Close notifications"
                                title="Close"
                            >
                                <i className="bi bi-x-lg" aria-hidden="true" />
                            </button>
                        </div>
                    </div>

                    {/* Body States */}
                    {isLoading ? (
                        <div className="notif-skeleton-list" aria-busy="true" aria-label="Loading notifications">
                            {[1, 2, 3].map((idx) => (
                                <div key={idx} className="notif-skeleton-row">
                                    <div
                                        className="cm-skeleton rounded-3 flex-shrink-0"
                                        style={{ width: 36, height: 36 }}
                                    />
                                    <div className="flex-grow-1 min-w-0">
                                        <div className="cm-skeleton rounded-2 mb-2" style={{ width: '60%', height: 13 }} />
                                        <div className="cm-skeleton rounded-2 mb-1" style={{ width: '90%', height: 11 }} />
                                        <div className="cm-skeleton rounded-2" style={{ width: '40%', height: 10 }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : isError ? (
                        <div className="notif-state-box">
                            <div className="notif-state-box__icon is-error" aria-hidden="true">
                                <i className="bi bi-exclamation-triangle" />
                            </div>
                            <div className="notif-state-box__title">Unable to load notifications</div>
                            <p className="notif-state-box__desc">
                                Check your connection and try again.
                            </p>
                            <button
                                type="button"
                                className="notif-retry-btn"
                                onClick={() => refetch()}
                            >
                                <i className="bi bi-arrow-repeat" aria-hidden="true" />
                                <span>Retry</span>
                            </button>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="notif-state-box">
                            <div className="notif-state-box__icon is-empty" aria-hidden="true">
                                <i className="bi bi-bell-slash" />
                            </div>
                            <div className="notif-state-box__title">You are all caught up</div>
                            <p className="notif-state-box__desc">
                                Document processing updates will appear here when you upload files.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="notif-scroll-body">
                                {notifications.map((notification) => (
                                    <NotificationItem
                                        key={notification.id}
                                        notification={notification}
                                        onClick={handleNotificationClick}
                                        isNavigating={navigatingId === notification.id}
                                    />
                                ))}
                            </div>

                            <div className="notif-footer">
                                <i className="bi bi-broadcast text-primary" aria-hidden="true" />
                                <span>Live sync active • Updates every 30s</span>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
