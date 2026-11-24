import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { formatChatMessage } from '../utils/formatChatMessage';
import EvidenceBadge from './EvidenceBadge';
import ChatSourceList from './ChatSourceList';
import Button from '@/components/ui/Button';
import { coursePath, COURSE_TAB } from '@/constants/routes';

/**
 * Renders an individual chat message (User or Assistant) with evidence rating and feedback controls.
 */
export default function ChatMessage({ message, courseId, onRetry, onRate }) {
    const [highlightedRank, setHighlightedRank] = useState(null);
    const [copied, setCopied] = useState(false);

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

    const handleCopy = async () => {
        if (!message.content) return;
        try {
            await navigator.clipboard.writeText(message.content);
            setCopied(true);
            toast.success('Response copied to clipboard');
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error('Failed to copy response');
        }
    };

    // User Message Bubble
    if (isUser) {
        return (
            <div className="d-flex justify-content-end chat-message-row chat-message-user mb-4">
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
            <div className="d-flex align-items-start gap-3 chat-message-row chat-message-error mb-4">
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
        <div className="d-flex align-items-start gap-3 chat-message-row chat-message-assistant mb-4">
            <div
                className="d-flex align-items-center justify-content-center rounded-circle bg-primary text-white flex-shrink-0 shadow-2xs mt-1"
                style={{ width: 34, height: 34 }}
            >
                <i className="bi bi-stars fs-6" aria-hidden="true" />
            </div>

            <div className="card border shadow-xs rounded-4 p-4 bg-white cm-ai-panel chat-assistant-bubble flex-grow-1">
                {/* Header: Title, Tags & Evidence Badge */}
                <div className="d-flex align-items-center justify-content-between gap-2 mb-3 pb-2.5 border-bottom border-light-subtle flex-wrap">
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span className="fw-bold text-dark text-sm">CourseMind AI</span>
                        <span className="badge badge-soft-neutral rounded text-2xs text-secondary font-monospace px-1.5 py-0.5">
                            {insufficientEvidence ? 'Grounding Check' : 'Grounded'}
                        </span>
                        {message.contains_ai_examples && (
                            <span className="cm-ai-chip" style={{ fontSize: '0.625rem', height: 20 }}>
                                <i className="bi bi-stars me-1" aria-hidden="true" />
                                AI Example
                            </span>
                        )}
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        {/* Evidence Badge (Well supported / Partly supported / Not enough evidence) */}
                        <EvidenceBadge
                            evidenceStrength={message.evidence_strength}
                            insufficientEvidence={insufficientEvidence}
                        />

                        {message.timestamp && (
                            <span className="text-2xs text-muted font-monospace ms-1">
                                {new Date(message.timestamp).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </span>
                        )}
                    </div>
                </div>

                {/* Insufficient Evidence: Dedicated Card matching Stitch Assistant Response 2 */}
                {insufficientEvidence ? (
                    <div className="chat-insufficient-evidence-section">
                        <div className="p-4 rounded-3 border border-warning-subtle bg-warning bg-opacity-10 mb-3">
                            <div className="d-flex align-items-center gap-2 text-warning-emphasis mb-2">
                                <i className="bi bi-exclamation-triangle-fill fs-5 text-warning" aria-hidden="true" />
                                <h6 className="fw-bold mb-0 text-dark">Not enough course material</h6>
                            </div>
                            <p className="text-secondary text-xs mb-3" style={{ lineHeight: 1.6 }}>
                                {message.content}
                            </p>
                            <div className="d-flex align-items-center gap-3 flex-wrap">
                                {courseId ? (
                                    <Link
                                        to={coursePath(courseId, COURSE_TAB.DOCUMENTS)}
                                        className="btn btn-primary btn-sm py-1.5 px-3 text-xs fw-semibold d-inline-flex align-items-center gap-1.5 rounded-2 shadow-2xs"
                                    >
                                        <i className="bi bi-upload" aria-hidden="true" />
                                        <span>Go to Documents</span>
                                    </Link>
                                ) : null}
                                <span className="text-2xs text-muted">
                                    Upload supplementary papers or syllabus addenda to unlock this query.
                                </span>
                            </div>
                        </div>
                        <div className="text-2xs text-muted fst-italic">
                            No source references were cited to prevent AI hallucination or out-of-scope curriculum bias.
                        </div>
                    </div>
                ) : (
                    <>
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
                    </>
                )}

                {/* Bottom Utility Icons & Feedback Rating Controls */}
                <div className="d-flex align-items-center justify-content-between pt-3 mt-3 border-top border-light-subtle flex-wrap gap-2 text-secondary">
                    {/* Left: Copy & Evidence Rating Thumbs Controls */}
                    <div className="d-inline-flex align-items-center gap-2">
                        <button
                            type="button"
                            className={`btn btn-ghost btn-sm p-1.5 rounded-2 text-secondary hover-text-dark transition-all ${
                                copied ? 'text-success' : ''
                            }`}
                            onClick={handleCopy}
                            title={copied ? 'Copied!' : 'Copy response'}
                            aria-label="Copy response text"
                        >
                            <i className={`bi ${copied ? 'bi-check2' : 'bi-clipboard'}`} style={{ fontSize: '0.875rem' }} />
                        </button>

                        <button
                            type="button"
                            className={`btn btn-ghost btn-sm p-1.5 rounded-2 transition-all ${
                                message.rating === 'positive'
                                    ? 'text-primary fw-bold bg-primary bg-opacity-10'
                                    : 'text-secondary hover-text-dark'
                            }`}
                            onClick={() => onRate?.(message.id, 'positive')}
                            title="Helpful — Well supported answer"
                            aria-label="Mark response as helpful"
                            aria-pressed={message.rating === 'positive'}
                        >
                            <i
                                className={`bi ${
                                    message.rating === 'positive'
                                        ? 'bi-hand-thumbs-up-fill'
                                        : 'bi-hand-thumbs-up'
                                }`}
                                style={{ fontSize: '0.875rem' }}
                            />
                        </button>

                        <button
                            type="button"
                            className={`btn btn-ghost btn-sm p-1.5 rounded-2 transition-all ${
                                message.rating === 'negative'
                                    ? 'text-danger fw-bold bg-danger bg-opacity-10'
                                    : 'text-secondary hover-text-dark'
                            }`}
                            onClick={() => onRate?.(message.id, 'negative')}
                            title="Not helpful — Inaccurate or unsupported"
                            aria-label="Mark response as not helpful"
                            aria-pressed={message.rating === 'negative'}
                        >
                            <i
                                className={`bi ${
                                    message.rating === 'negative'
                                        ? 'bi-hand-thumbs-down-fill'
                                        : 'bi-hand-thumbs-down'
                                }`}
                                style={{ fontSize: '0.875rem' }}
                            />
                        </button>

                        {message.rating && (
                            <span className="text-2xs text-muted ms-1 fst-italic">
                                Feedback recorded for this session
                            </span>
                        )}
                    </div>

                    {/* Right: Answer Style / Depth Metadata */}
                    <div className="d-flex align-items-center gap-2 text-2xs text-muted font-monospace">
                        {message.depth && (
                            <span className="badge badge-soft-neutral rounded-pill px-2 py-0.5 text-secondary">
                                Depth: {message.depth}
                            </span>
                        )}
                        {message.simplified && (
                            <span className="badge badge-soft-neutral rounded-pill px-2 py-0.5 text-secondary">
                                Simplified
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
