import ChatSessionItem from './ChatSessionItem';
import Button from '@/components/ui/Button';

/**
 * ChatSessionList - Renders the sidebar / drawer list of recent chat conversations.
 * Uses top-level .cm-session-* classes so desktop rail and portaled Offcanvas share identical styling.
 */
export default function ChatSessionList({
    sessions = [],
    isLoading = false,
    isError = false,
    error = null,
    refetch,
    activeSessionId = null,
    loadingSessionId = null,
    onSelectSession,
    onNewChat,
    onClose,
    isMobile = false,
}) {
    const handleSelect = (sessionId) => {
        onSelectSession(sessionId);
        if (isMobile && onClose) {
            onClose();
        }
    };

    const handleNew = () => {
        onNewChat();
        if (isMobile && onClose) {
            onClose();
        }
    };

    return (
        <div className="cm-session-sidebar">
            {/* Single-Row Header */}
            <div className="cm-session-header">
                <div className="d-flex align-items-center gap-2 min-w-0">
                    <h3 className="cm-session-header-title">Chat History</h3>
                    {!isLoading && (
                        <span className="cm-session-count-badge">{sessions.length}</span>
                    )}
                </div>

                <div className="d-flex align-items-center flex-shrink-0" style={{ gap: 6 }}>
                    <button
                        type="button"
                        className="cm-session-new-btn"
                        onClick={handleNew}
                        title="Start a fresh conversation"
                    >
                        <i className="bi bi-plus-lg" aria-hidden="true" />
                        <span>New</span>
                    </button>

                    {isMobile && onClose && (
                        <button
                            type="button"
                            className="cm-session-close-btn"
                            aria-label="Close chat history"
                            onClick={onClose}
                        >
                            <i className="bi bi-x-lg" aria-hidden="true" />
                        </button>
                    )}
                </div>
            </div>

            {/* Scrollable Session List */}
            <div className="cm-session-list">
                {isLoading ? (
                    <div className="d-flex flex-column gap-2" aria-label="Loading chat history">
                        {[1, 2, 3, 4].map((idx) => (
                            <div
                                key={idx}
                                className="p-3 rounded-3 border border-light-subtle placeholder-glow bg-white"
                                style={{ minHeight: '58px' }}
                            >
                                <span className="placeholder col-8 rounded mb-2 d-block" />
                                <span className="placeholder col-4 rounded d-block" style={{ height: '10px' }} />
                            </div>
                        ))}
                    </div>
                ) : isError ? (
                    <div className="cm-session-state-box">
                        <i className="bi bi-exclamation-circle text-danger fs-3 mb-2 d-block" aria-hidden="true" />
                        <p className="text-xs text-secondary mb-3">
                            {error?.message || 'Failed to load chat history'}
                        </p>
                        {refetch && (
                            <Button
                                variant="white"
                                size="sm"
                                className="text-xs px-3 py-1.5 border shadow-2xs rounded-pill"
                                onClick={() => refetch()}
                            >
                                <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
                                Retry
                            </Button>
                        )}
                    </div>
                ) : sessions.length === 0 ? (
                    <div className="cm-session-state-box">
                        <div
                            className="rounded-circle bg-white border border-light-subtle d-flex align-items-center justify-content-center text-muted mb-2"
                            style={{ width: '40px', height: '40px' }}
                        >
                            <i className="bi bi-chat-square-text fs-5" aria-hidden="true" />
                        </div>
                        <h4 className="text-xs fw-semibold text-dark mb-1">
                            No previous conversations
                        </h4>
                        <p className="text-2xs text-secondary mb-3" style={{ maxWidth: '210px' }}>
                            Ask any question about your course materials to start your first session.
                        </p>
                        <Button
                            variant="primary"
                            size="sm"
                            className="text-xs px-3 py-1.5 rounded-pill shadow-2xs d-inline-flex align-items-center gap-1.5"
                            onClick={handleNew}
                        >
                            <i className="bi bi-chat-dots" aria-hidden="true" />
                            <span>Start First Chat</span>
                        </Button>
                    </div>
                ) : (
                    sessions.map((session) => (
                        <ChatSessionItem
                            key={session.id}
                            session={session}
                            isActive={session.id === activeSessionId}
                            isLoadingDetail={session.id === loadingSessionId}
                            onSelect={handleSelect}
                        />
                    ))
                )}
            </div>

            {/* Footer Note */}
            <div className="p-2.5 border-top border-light-subtle bg-white text-center flex-shrink-0">
                <span className="text-muted" style={{ fontSize: '11px' }}>
                    Last 30 days of study sessions
                </span>
            </div>
        </div>
    );
}
