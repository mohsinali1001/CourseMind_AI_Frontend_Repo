/**
 * ChatLoading - Typing indicator displayed while Gemini retrieves course chunks
 * and synthesizes the grounded answer.
 */
export default function ChatLoading() {
    return (
        <div className="d-flex align-items-start gap-2.5 my-3 chat-message-row chat-message-assistant" role="status" aria-live="polite">
            <div
                className="d-flex align-items-center justify-content-center rounded-circle bg-primary text-white flex-shrink-0 shadow-2xs"
                style={{ width: 34, height: 34 }}
            >
                <i className="bi bi-stars fs-6" aria-hidden="true" />
            </div>

            <div className="card border-0 shadow-xs rounded-4 p-3 bg-white cm-ai-panel chat-loading-card" style={{ maxWidth: 440 }}>
                <div className="d-flex align-items-center gap-2">
                    <span className="typing-dots">
                        <span className="dot" />
                        <span className="dot" />
                        <span className="dot" />
                    </span>
                    <span className="text-xs text-muted fw-medium">
                        Searching course documents &amp; synthesizing answer...
                    </span>
                </div>
            </div>
        </div>
    );
}
