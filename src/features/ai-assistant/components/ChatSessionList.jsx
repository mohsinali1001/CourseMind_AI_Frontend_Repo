import ChatSessionItem from './ChatSessionItem';
import Button from '@/components/ui/Button';

/**
 * ChatSessionList - Renders the sidebar / drawer list of recent chat conversations.
 * Includes loading skeletons, empty state, error state with retry, and active session highlight.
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
        <div className="chat-history-panel d-flex flex-column h-100 bg-white border rounded-3 overflow-hidden shadow-2xs">
            {/* Header: Title, Count Badge, and New Chat Action */}
            <div className="p-3 border-bottom d-flex align-items-center justify-content-between flex-shrink-0 bg-white">
                <div className="d-flex align-items-center gap-2">
                    <span className="text-2xs fw-bold text-dark text-uppercase tracking-wider">
                        Chat History
                    </span>
                    {!isLoading && (
                        <span className="badge badge-soft-neutral rounded-pill px-2 py-0.5 text-2xs fw-semibold text-secondary">
                            {sessions.length}
                        </span>
                    )}
                </div>

                <div className="d-flex align-items-center gap-1.5">
                    <button
                        type="button"
                        className="btn btn-sm btn-link text-primary text-decoration-none p-1 px-2 rounded-2 fw-semibold d-inline-flex align-items-center gap-1 text-2xs hover-bg-subtle"
                        onClick={handleNew}
                        title="Start a fresh conversation"
                    >
                        <i className="bi bi-plus-lg text-xs" aria-hidden="true" />
                        <span>New Chat</span>
                    </button>

                    {isMobile && onClose && (
                        <button
                            type="button"
                            className="btn-close ms-1"
                            aria-label="Close"
                            onClick={onClose}
                        />
                    )}
                </div>
            </div>

            {/* Scrollable Session List Area */}
            <div className="flex-grow-1 overflow-y-auto p-2 d-flex flex-column gap-1.5 chat-history-scroll">
                {isLoading ? (
                    // Loading Skeletons
                    <div className="p-2 d-flex flex-column gap-2" aria-label="Loading chat history">
                        {[1, 2, 3, 4].map((idx) => (
                            <div
                                key={idx}
                                className="p-2.5 rounded-3 border border-light-subtle placeholder-glow bg-white"
                                style={{ minHeight: '58px' }}
                            >
                                <span className="placeholder col-8 rounded mb-2 d-block" />
                                <span className="placeholder col-4 rounded d-block" style={{ height: '10px' }} />
                            </div>
                        ))}
                    </div>
                ) : isError ? (
                    // Error State with Retry
                    <div className="p-3 text-center my-auto">
                        <i className="bi bi-exclamation-circle text-danger fs-3 mb-2 d-block" aria-hidden="true" />
                        <p className="text-xs text-secondary mb-2">
                            {error?.message || 'Failed to load chat history'}
                        </p>
                        {refetch && (
                            <Button
                                variant="white"
                                size="sm"
                                className="text-xs px-3 py-1 border shadow-2xs rounded-pill"
                                onClick={() => refetch()}
                            >
                                <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
                                Retry
                            </Button>
                        )}
                    </div>
                ) : sessions.length === 0 ? (
                    // Empty State
                    <div className="p-4 text-center my-auto d-flex flex-column align-items-center">
                        <div
                            className="rounded-circle bg-light d-flex align-items-center justify-content-center text-muted mb-2"
                            style={{ width: '40px', height: '40px' }}
                        >
                            <i className="bi bi-chat-square-text fs-5" aria-hidden="true" />
                        </div>
                        <h4 className="text-xs fw-semibold text-dark mb-1">
                            No previous conversations yet
                        </h4>
                        <p className="text-2xs text-secondary mb-3" style={{ maxWidth: '200px' }}>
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
                    // List of Sessions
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
            <div className="p-2.5 border-top bg-light-subtle text-center flex-shrink-0">
                <span className="text-2xs text-muted" style={{ fontSize: '11px' }}>
                    Last 30 days of study sessions
                </span>
            </div>
        </div>
    );
}
