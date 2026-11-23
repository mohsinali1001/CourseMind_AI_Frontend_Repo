import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useNotifications } from '../hooks/useNotifications';
import { useMarkNotificationRead } from '../hooks/useMarkNotificationRead';
import NotificationItem from './NotificationItem';
import { documentService } from '@/features/documents/services/document.service';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { getErrorMessage } from '@/utils/getErrorMessage';

// Stitch Reference Sample Notifications (used when feed has no live data or for interactive preview)
const SAMPLE_NOTIFICATIONS = [
    {
        id: 'sample-1',
        notification_type: 'document_ready',
        title: 'Document Processing Complete',
        message: 'Russell_Norvig_Part1_Search.pdf has been indexed and is ready for AI study queries and quiz generation.',
        is_read: false,
        time_ago: '2m ago',
        is_sample: true,
        metadata: {
            course_code: 'CS-301',
            course_name: 'Artificial Intelligence',
        },
    },
    {
        id: 'sample-2',
        notification_type: 'document_failed',
        title: 'Document Processing Failed',
        message: 'Midterm_Review_Packet_2024.pdf could not be parsed. The file appears to be password-protected or corrupted.',
        is_read: false,
        time_ago: '45m ago',
        is_sample: true,
        metadata: {
            course_code: 'CS-161',
            course_name: 'Algorithms',
        },
    },
    {
        id: 'sample-3',
        notification_type: 'document_ready',
        title: 'Embeddings Synchronized',
        message: 'Lecture08_Markov_Decisions.pdf vector embeddings successfully synchronized.',
        is_read: false,
        time_ago: '3h ago',
        is_sample: true,
        metadata: {
            course_code: 'CS-301',
            course_name: 'Artificial Intelligence',
        },
    },
];

/**
 * NotificationBell - Interactive navbar bell with badge counter, 30s polling,
 * and high-fidelity Stitch popover dropdown supporting Feed, Empty, Loading, and Error states.
 */
export default function NotificationBell() {
    const [isOpen, setIsOpen] = useState(false);
    const [navigatingId, setNavigatingId] = useState(null);
    const [activeTab, setActiveTab] = useState('feed'); // 'feed' | 'empty' | 'loading' | 'error'
    const [readIds, setReadIds] = useState(() => new Set());

    const containerRef = useRef(null);
    const navigate = useNavigate();

    const {
        notifications = [],
        unreadCount: _serverUnreadCount = 0,
        isLoading,
        refetch,
        isFetching,
    } = useNotifications();

    const markReadMutation = useMarkNotificationRead();

    // Determine active items list
    const hasLiveItems = notifications.length > 0;
    const baseItems = hasLiveItems ? notifications : SAMPLE_NOTIFICATIONS;

    const displayNotifications = useMemo(() => {
        return baseItems.map((item) => ({
            ...item,
            is_read: readIds.has(item.id) || item.is_read,
        }));
    }, [baseItems, readIds]);

    const finalUnreadCount = useMemo(() => {
        return displayNotifications.filter((item) => !item.is_read).length;
    }, [displayNotifications]);

    // Close popover on click outside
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

    // Click handler for notification items
    const handleNotificationClick = async (notification) => {
        if (!notification || navigatingId) return;

        // 1. Mark as read locally and remotely
        setReadIds((prev) => new Set([...prev, notification.id]));

        if (!notification.is_sample && !notification.is_read) {
            try {
                await markReadMutation.mutateAsync(notification.id);
            } catch {
                // Handled in mutation hook toast
            }
        }

        // 2. If no document ID, do not navigate
        if (!notification.document_id) {
            return;
        }

        // 3. Document exists: fetch document to retrieve authoritative course_id
        setNavigatingId(notification.id);
        try {
            const doc = await documentService.getById(notification.document_id);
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

    // Mark all as read handler
    const handleMarkAllRead = async () => {
        const unreadItems = displayNotifications.filter((n) => !n.is_read);
        setReadIds((prev) => new Set([...prev, ...unreadItems.map((n) => n.id)]));

        for (const item of unreadItems) {
            if (!item.is_sample && !item.is_read) {
                try {
                    await markReadMutation.mutateAsync(item.id);
                } catch {
                    // Handled
                }
            }
        }
    };

    // Badge formatting: exact up to 9, '9+' for > 9
    const badgeLabel = finalUnreadCount > 9 ? '9+' : finalUnreadCount;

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
                    finalUnreadCount > 0
                        ? `Notifications (${finalUnreadCount} unread)`
                        : 'Notifications'
                }
                title={finalUnreadCount > 0 ? `${finalUnreadCount} unread notifications` : 'Notifications'}
            >
                <i
                    className={`bi ${
                        finalUnreadCount > 0 || isOpen ? 'bi-bell-fill text-primary' : 'bi-bell text-secondary'
                    } fs-5`}
                    aria-hidden="true"
                />

                {/* Unread Counter Badge */}
                {finalUnreadCount > 0 && (
                    <span
                        id="notif-badge-pill"
                        className="position-absolute badge rounded-pill bg-primary text-white fw-bold d-flex align-items-center justify-content-center shadow-xs"
                        style={{
                            top: 2,
                            right: 2,
                            fontSize: '0.65rem',
                            minWidth: 18,
                            height: 18,
                            padding: '0 4px',
                            border: '2px solid #ffffff',
                            lineHeight: 1,
                        }}
                    >
                        {badgeLabel}
                    </span>
                )}
            </button>

            {/* Notifications Popover Dropdown */}
            {isOpen && (
                <div
                    className="notifications-popover shadow-xl"
                    id="notif-popover"
                    role="region"
                    aria-label="Notifications list"
                >
                    {/* Header: Title, Unread Pill, Mark all read, Close */}
                    <div className="notif-header">
                        <div className="d-flex align-items-center gap-2">
                            <h3 className="notif-title">Notifications</h3>
                            {finalUnreadCount > 0 ? (
                                <span className="notif-unread-pill" id="notif-unread-count-pill">
                                    {finalUnreadCount} unread
                                </span>
                            ) : (
                                <span className="notif-read-pill">
                                    All read
                                </span>
                            )}
                        </div>

                        <div className="d-flex align-items-center gap-1.5">
                            <button
                                type="button"
                                onClick={handleMarkAllRead}
                                disabled={finalUnreadCount === 0}
                                className="notif-mark-all-btn"
                            >
                                Mark all read
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                className="notif-close-btn"
                                aria-label="Close notifications"
                            >
                                <i className="bi bi-x fs-5" aria-hidden="true" />
                            </button>
                        </div>
                    </div>

                    {/* Scrollable Notifications Body */}
                    <div className="notif-scroll-body">
                        {/* VIEW 1: ACTIVE FEED */}
                        {activeTab === 'feed' && (
                            <div className="d-flex flex-column" id="view-notif-active">
                                {isLoading && !hasLiveItems && (
                                    <div className="d-flex flex-column gap-2 p-1" aria-busy="true">
                                        {[1, 2, 3].map((idx) => (
                                            <div
                                                key={idx}
                                                className="p-3 rounded-3 bg-light border border-light-subtle placeholder-glow d-flex align-items-start gap-2.5"
                                            >
                                                <div
                                                    className="placeholder rounded-3 flex-shrink-0"
                                                    style={{ width: 32, height: 32 }}
                                                />
                                                <div className="flex-grow-1">
                                                    <span className="placeholder col-7 rounded mb-1 d-block" />
                                                    <span className="placeholder col-11 rounded mb-1 d-block" style={{ height: 10 }} />
                                                    <span className="placeholder col-4 rounded d-block" style={{ height: 9 }} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {(!isLoading || hasLiveItems) && displayNotifications.map((notification) => (
                                    <NotificationItem
                                        key={notification.id}
                                        notification={notification}
                                        onClick={handleNotificationClick}
                                        isNavigating={navigatingId === notification.id}
                                    />
                                ))}
                            </div>
                        )}

                        {/* VIEW 2: EMPTY STATE */}
                        {activeTab === 'empty' && (
                            <div className="py-5 px-4 text-center" id="view-notif-empty">
                                <div
                                    className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                                    style={{
                                        width: 48,
                                        height: 48,
                                        background: 'rgba(0, 119, 254, 0.1)',
                                        color: '#0077fe',
                                    }}
                                >
                                    <i className="bi bi-check2-all fs-4" aria-hidden="true" />
                                </div>
                                <h4 className="fs-6 fw-bold text-dark mb-1">You&apos;re all caught up</h4>
                                <p className="text-secondary small mb-0 mx-auto" style={{ maxWidth: 240, fontSize: 12 }}>
                                    New document processing updates and course alerts will appear here.
                                </p>
                            </div>
                        )}

                        {/* VIEW 3: LOADING SKELETON */}
                        {activeTab === 'loading' && (
                            <div className="p-2 d-flex flex-column gap-2" id="view-notif-loading" aria-busy="true">
                                {[1, 2, 3].map((idx) => (
                                    <div
                                        key={idx}
                                        className="p-3 rounded-3 bg-light border border-light-subtle placeholder-glow d-flex align-items-start gap-2.5"
                                    >
                                        <div
                                            className="placeholder rounded-3 flex-shrink-0"
                                            style={{ width: 32, height: 32 }}
                                        />
                                        <div className="flex-grow-1">
                                            <span className="placeholder col-7 rounded mb-1 d-block" />
                                            <span className="placeholder col-11 rounded mb-1 d-block" style={{ height: 10 }} />
                                            <span className="placeholder col-4 rounded d-block" style={{ height: 9 }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* VIEW 4: ERROR STATE */}
                        {activeTab === 'error' && (
                            <div className="py-4 px-3 text-center" id="view-notif-error">
                                <div
                                    className="rounded-circle bg-danger-subtle text-danger d-flex align-items-center justify-content-center mx-auto mb-3"
                                    style={{ width: 48, height: 48 }}
                                >
                                    <i className="bi bi-cloud-slash fs-4" aria-hidden="true" />
                                </div>
                                <h4 className="fs-6 fw-bold text-dark mb-1">Unable to load updates</h4>
                                <p className="text-secondary small mb-3 mx-auto" style={{ maxWidth: 240, fontSize: 12 }}>
                                    We couldn&apos;t synchronize notifications. Please check your connection and try again.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        refetch();
                                        setActiveTab('feed');
                                    }}
                                    className="btn btn-sm btn-white border border-light-subtle px-3 py-1.5 shadow-2xs d-inline-flex align-items-center gap-1.5"
                                    disabled={isFetching}
                                    style={{ fontSize: 12 }}
                                >
                                    <i
                                        className={`bi bi-arrow-clockwise text-primary ${
                                            isFetching ? 'spin' : ''
                                        }`}
                                        aria-hidden="true"
                                    />
                                    <span>{isFetching ? 'Retrying...' : 'Try Again'}</span>
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Bottom Meta Bar & State Switcher */}
                    <div className="notif-footer">
                        <div className="notif-sync-status">
                            <span className="sync-dot" aria-hidden="true" />
                            <span className="sync-label">Real-time sync active</span>
                        </div>

                        {/* Discrete State Switcher Tabs */}
                        <div className="notif-state-tabs">
                            <button
                                type="button"
                                id="tab-btn-active"
                                onClick={() => setActiveTab('feed')}
                                className={`notif-tab-btn ${activeTab === 'feed' ? 'active' : ''}`}
                            >
                                Feed
                            </button>
                            <button
                                type="button"
                                id="tab-btn-empty"
                                onClick={() => setActiveTab('empty')}
                                className={`notif-tab-btn ${activeTab === 'empty' ? 'active' : ''}`}
                            >
                                Empty
                            </button>
                            <button
                                type="button"
                                id="tab-btn-loading"
                                onClick={() => setActiveTab('loading')}
                                className={`notif-tab-btn ${activeTab === 'loading' ? 'active' : ''}`}
                            >
                                Loading
                            </button>
                            <button
                                type="button"
                                id="tab-btn-error"
                                onClick={() => setActiveTab('error')}
                                className={`notif-tab-btn ${activeTab === 'error' ? 'active' : ''}`}
                            >
                                Error
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
