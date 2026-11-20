import Button from '@/components/ui/Button';

/**
 * ChatHeader - Top navigation and grounding status bar for the AI assistant.
 */
export default function ChatHeader({
    readyCount = 0,
    hasMessages = false,
    onNewChat,
}) {
    return (
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 chat-header">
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
                    </div>
                    <p className="text-secondary text-xs mb-0 text-truncate">
                        Ask questions about your syllabus and lecture slides — answers include verified citations.
                    </p>
                </div>
            </div>

            <div className="d-flex align-items-center gap-2 flex-shrink-0">
                {hasMessages && (
                    <Button
                        variant="white"
                        size="sm"
                        className="text-xs px-3 py-1.5 border shadow-2xs d-inline-flex align-items-center gap-1.5 rounded-3 fw-medium"
                        onClick={onNewChat}
                        title="Start a new conversation"
                    >
                        <i className="bi bi-arrow-counterclockwise text-primary" aria-hidden="true" />
                        <span>New Conversation</span>
                    </Button>
                )}
            </div>
        </div>
    );
}
