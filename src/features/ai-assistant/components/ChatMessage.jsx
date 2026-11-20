import { useState } from 'react';
import { formatChatMessage } from '../utils/formatChatMessage';
import ChatSourceList from './ChatSourceList';
import Button from '@/components/ui/Button';

/**
 * Renders an individual chat message (User or Assistant).
 */
export default function ChatMessage({ message, onRetry }) {
    const [highlightedRank, setHighlightedRank] = useState(null);

    const isUser = message.role === 'user';
    const isError = Boolean(message.isError);
    const insufficientEvidence = Boolean(message.insufficient_evidence);

    const handleCitationClick = (rank) => {
        setHighlightedRank(rank);
        const targetElement = document.getElementById(`source-card-${rank}`);
        if (targetElement) {
            targetElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        setTimeout(() => setHighlightedRank(null), 3000);
    };

    // User Message Bubble
    if (isUser) {
        return (
            <div className="d-flex justify-content-end chat-message-row chat-message-user">
                <div className="d-flex align-items-end gap-2.5" style={{ maxWidth: '78%' }}>
                    <div className="chat-user-bubble">
                        <p className="mb-0 text-sm text-white" style={{ whiteSpace: 'pre-wrap' }}>
                            {message.content}
                        </p>
                        {message.timestamp && (
                            <div className="text-end mt-1">
                                <span className="text-2xs text-white text-opacity-75 font-monospace">
                                    {new Date(message.timestamp).toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </span>
                            </div>
                        )}
                    </div>
                    <div
                        className="d-flex align-items-center justify-content-center rounded-circle bg-light border text-muted flex-shrink-0 shadow-2xs"
                        style={{ width: 32, height: 32 }}
                        title="You"
                    >
                        <i className="bi bi-person text-secondary text-xs" aria-hidden="true" />
                    </div>
                </div>
            </div>
        );
    }

    // Error Message State
    if (isError) {
        return (
            <div className="d-flex align-items-start gap-3 chat-message-row chat-message-error">
                <div
                    className="d-flex align-items-center justify-content-center rounded-circle bg-danger bg-opacity-10 text-danger flex-shrink-0 mt-1"
                    style={{ width: 34, height: 34 }}
                >
                    <i className="bi bi-exclamation-triangle-fill fs-6" aria-hidden="true" />
                </div>
                <div className="card border-danger border-opacity-25 bg-danger bg-opacity-5 rounded-4 p-3.5 shadow-2xs flex-grow-1" style={{ maxWidth: 640 }}>
                    <div className="fw-semibold text-danger text-sm mb-1 d-flex align-items-center gap-1.5">
                        <i className="bi bi-x-circle" />
                        <span>Could not get AI response</span>
                    </div>
                    <p className="text-secondary text-xs mb-2.5">
                        {message.content}
                    </p>
                    {message.requestId && (
                        <div className="text-2xs text-muted mb-2.5 font-monospace">
                            Request ID: {message.requestId}
                        </div>
                    )}
                    {onRetry && (
                        <Button
                            variant="white"
                            size="sm"
                            className="border text-xs px-3 py-1 shadow-2xs d-inline-flex align-items-center gap-1.5 rounded-3"
                            onClick={onRetry}
                        >
                            <i className="bi bi-arrow-clockwise" />
                            <span>Retry Question</span>
                        </Button>
                    )}
                </div>
            </div>
        );
    }

    // Assistant Message Card
    return (
        <div className="d-flex align-items-start gap-3 chat-message-row chat-message-assistant">
            <div
                className="d-flex align-items-center justify-content-center rounded-circle bg-primary text-white flex-shrink-0 shadow-2xs mt-1"
                style={{ width: 34, height: 34 }}
            >
                <i className="bi bi-stars fs-6" aria-hidden="true" />
            </div>

            <div className="card border-0 shadow-xs rounded-4 p-3.5 bg-white cm-ai-panel chat-assistant-bubble flex-grow-1">
                {/* Header tag */}
                <div className="d-flex align-items-center justify-content-between gap-2 mb-2.5 pb-2 border-bottom border-light-subtle flex-wrap">
                    <div className="d-flex align-items-center gap-2">
                        <span className="fw-bold text-dark text-xs">CourseMind AI</span>
                        {insufficientEvidence ? (
                            <span className="badge badge-soft-warning rounded-pill text-2xs px-2.5 py-0.5 d-inline-flex align-items-center gap-1">
                                <i className="bi bi-info-circle" />
                                Insufficient Evidence in Documents
                            </span>
                        ) : (
                            <span className="badge badge-soft-primary rounded-pill text-2xs px-2.5 py-0.5 d-inline-flex align-items-center gap-1">
                                <i className="bi bi-check2-circle" />
                                Grounded Answer
                            </span>
                        )}
                    </div>
                    {message.timestamp && (
                        <span className="text-2xs text-muted font-monospace">
                            {new Date(message.timestamp).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                            })}
                        </span>
                    )}
                </div>

                {/* Insufficient Evidence Warning Banner */}
                {insufficientEvidence && (
                    <div className="alert alert-warning py-2.5 px-3 text-xs rounded-3 mb-3 d-flex align-items-start gap-2 border-warning border-opacity-25">
                        <i className="bi bi-exclamation-triangle-fill text-warning flex-shrink-0 mt-0.5" />
                        <div>
                            <strong>No direct matches in uploaded materials:</strong> The assistant found insufficient evidence in your course documents for this question. To get a verified grounded answer, upload lecture notes or past papers covering this topic.
                        </div>
                    </div>
                )}

                {/* Formatted Answer Body */}
                <div className="chat-answer-body text-dark">
                    {formatChatMessage(message.content, handleCitationClick)}
                </div>

                {/* Grounded Sources */}
                {message.sources && message.sources.length > 0 && (
                    <ChatSourceList
                        sources={message.sources}
                        highlightedRank={highlightedRank}
                    />
                )}
            </div>
        </div>
    );
}
