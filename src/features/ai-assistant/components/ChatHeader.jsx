import Button from '@/components/ui/Button';
import AiQuotaBadge from '@/components/shared/AiQuotaBadge';

/**
 * ChatHeader - Sleek single-row header bar for AI Study Assistant.
 * Desktop (>=992px) hides redundant History toggle; Mobile (<992px) shows History drawer button + New.
 */
export default function ChatHeader({
    readyCount = 0,
    hasMessages = false,
    sessionCount = 0,
    activeSessionTitle = null,
    onOpenMobileHistory,
    onNewChat,
}) {
    return (
        <div className="chat-header">
            {/* Left Group: Icon Badge, Title, Grounding Status Pills */}
            <div className="chat-header-left">
                <div className="chat-header-icon" aria-hidden="true">
                    <i className="bi bi-stars fs-6" />
                </div>

                <h2 className="chat-header-title">AI Study Assistant</h2>

                <span className="chat-status-pill badge-soft-primary">
                    <i className="bi bi-shield-check" aria-hidden="true" />
                    <span>Grounded</span>
                </span>

                {readyCount > 0 ? (
                    <span className="chat-status-pill chat-header-secondary-pill badge-soft-success">
                        <i className="bi bi-file-earmark-check" aria-hidden="true" />
                        <span>
                            {readyCount} {readyCount === 1 ? 'ready doc' : 'ready docs'}
                        </span>
                    </span>
                ) : (
                    <span className="chat-status-pill chat-header-secondary-pill badge-soft-warning">
                        <i className="bi bi-exclamation-triangle" aria-hidden="true" />
                        <span>No ready docs</span>
                    </span>
                )}
            </div>

            {/* Right Group: Quota Badge + Mobile History Drawer + Context-Aware Clear/New */}
            <div className="chat-header-right">
                <AiQuotaBadge compact className="d-none d-sm-inline-flex" />
                {onOpenMobileHistory && (
                    <button
                        type="button"
                        className="chat-mobile-history-btn d-lg-none"
                        onClick={onOpenMobileHistory}
                        aria-label="Open chat history"
                    >
                        <i className="bi bi-clock-history text-primary" aria-hidden="true" />
                        <span>History</span>
                        {sessionCount > 0 && (
                            <span className="badge rounded-pill bg-light text-secondary border border-light-subtle px-1.5 py-0 text-2xs">
                                {sessionCount}
                            </span>
                        )}
                    </button>
                )}

                {/* Mobile + New button */}
                <button
                    type="button"
                    className="chat-mobile-history-btn d-lg-none text-primary"
                    onClick={onNewChat}
                    title={hasMessages ? 'Start a new chat' : 'New chat'}
                    aria-label="New chat"
                >
                    <i className="bi bi-plus-lg" aria-hidden="true" />
                    <span>New</span>
                </button>

                {/* Desktop Clear/New Chat only shown when a conversation is active */}
                {(hasMessages || activeSessionTitle) && (
                    <Button
                        variant="white"
                        size="sm"
                        className="d-none d-lg-inline-flex align-items-center gap-1.5 text-xs px-2.5 py-1.5 border shadow-2xs rounded-3 fw-medium text-secondary hover-text-dark"
                        onClick={onNewChat}
                        title="Clear current chat and start a fresh session"
                    >
                        <i className="bi bi-arrow-counterclockwise text-primary" aria-hidden="true" />
                        <span>Clear Chat</span>
                    </Button>
                )}
            </div>
        </div>
    );
}
