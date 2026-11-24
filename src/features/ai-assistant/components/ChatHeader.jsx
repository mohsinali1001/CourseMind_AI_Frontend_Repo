import Button from '@/components/ui/Button';

/**
 * ChatHeader - Top navigation, grounding status bar, and session controls for the AI assistant.
 * Matches Google Stitch reference with responsive History toggle and New Chat buttons.
 */
export default function ChatHeader({
    readyCount = 0,
    hasMessages = false,
    sessionCount = 0,
    activeSessionTitle = null,
    isHistoryOpen = false,
    onToggleHistory,
    onNewChat,
}) {
    return (
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 chat-header">
            {/* Left: Assistant Identity & Grounding Badges */}
            <div className="d-flex align-items-center gap-3 min-w-0">
                <div className="chat-header-icon" aria-hidden="true">
                    <i className="bi bi-stars fs-5" />
                </div>
                <div className="min-w-0">
                    <div className="d-flex align-items-center gap-2 flex-wrap mb-0.5">
                        <h2 className="fs-6 fw-bold text-dark mb-0 text-truncate">
                            AI Study Assistant
                        </h2>

                        <span className="badge badge-soft-primary rounded-pill text-2xs fw-semibold px-2 py-0.5 d-inline-flex align-items-center gap-1">
                            <i className="bi bi-shield-check" aria-hidden="true" />
                            Grounded
                        </span>

                        {readyCount > 0 ? (
                            <span className="badge badge-soft-success rounded-pill text-2xs fw-semibold px-2 py-0.5 d-inline-flex align-items-center gap-1">
                                <i className="bi bi-file-earmark-check" aria-hidden="true" />
                                {readyCount} {readyCount === 1 ? 'ready document' : 'ready documents'}
                            </span>
                        ) : (
                            <span className="badge badge-soft-warning rounded-pill text-2xs fw-semibold px-2 py-0.5 d-inline-flex align-items-center gap-1">
                                <i className="bi bi-exclamation-triangle" aria-hidden="true" />
                                No ready documents
                            </span>
                        )}

                        {activeSessionTitle && (
                            <span
                                className="badge badge-soft-neutral rounded-pill text-2xs fw-medium px-2 py-0.5 text-truncate d-none d-md-inline-block"
                                style={{ maxWidth: 220 }}
                                title={`Active session: ${activeSessionTitle}`}
                            >
                                <i className="bi bi-chat-left-text me-1" aria-hidden="true" />
                                {activeSessionTitle}
                            </span>
                        )}
                    </div>

                    <p className="text-secondary text-xs mb-0 text-truncate">
                        Ask questions about your syllabus and lecture slides — answers include verified citations.
                    </p>
                </div>
            </div>

            {/* Right: History Toggle & New Chat Actions */}
            <div className="d-flex align-items-center gap-2 flex-shrink-0">
                {onToggleHistory && (
                    <Button
                        variant={isHistoryOpen ? 'primary' : 'white'}
                        size="sm"
                        className={`text-xs px-3 py-1.5 border shadow-2xs d-inline-flex align-items-center gap-1.5 rounded-3 fw-medium ${
                            isHistoryOpen ? 'bg-primary bg-opacity-10 text-primary border-primary border-opacity-25' : ''
                        }`}
                        onClick={onToggleHistory}
                        title="Toggle conversation history"
                        aria-label="Toggle chat history"
                    >
                        <i className="bi bi-clock-history" aria-hidden="true" />
                        <span>History</span>
                        {sessionCount > 0 && (
                            <span
                                className={`badge rounded-pill px-1.5 py-0 text-2xs ${
                                    isHistoryOpen ? 'bg-primary text-white' : 'bg-light text-secondary'
                                }`}
                            >
                                {sessionCount}
                            </span>
                        )}
                    </Button>
                )}

                <Button
                    variant="white"
                    size="sm"
                    className="text-xs px-3 py-1.5 border shadow-2xs d-inline-flex align-items-center gap-1.5 rounded-3 fw-medium text-secondary hover-text-dark"
                    onClick={onNewChat}
                    title={hasMessages ? 'Clear current chat and start a fresh session' : 'Start a new conversation'}
                >
                    <i className={hasMessages ? 'bi bi-arrow-counterclockwise text-primary' : 'bi bi-plus-lg text-primary'} aria-hidden="true" />
                    <span>{hasMessages ? 'Clear Chat' : 'New Chat'}</span>
                </Button>
            </div>
        </div>
    );
}
