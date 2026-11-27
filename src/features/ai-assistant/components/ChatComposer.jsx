import { useRef, useEffect } from 'react';
import { MIN_QUESTION_LENGTH, MAX_QUESTION_LENGTH } from '../constants';
import ChatOptionsBar from './ChatOptionsBar';

/**
 * ChatComposer - Unified bottom dock combining ChatOptionsBar and the auto-resizing input row.
 */
export default function ChatComposer({
    value = '',
    onChange,
    onSend,
    isPending = false,
    hasReadyDocs = true,
    isQuotaExhausted = false,
    preferences,
    onPreferenceChange,
}) {
    const textareaRef = useRef(null);

    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.style.height = 'auto';
        const scrollHeight = textarea.scrollHeight;
        textarea.style.height = `${Math.min(Math.max(scrollHeight, 40), 132)}px`;
    }, [value]);

    const trimmed = value.trim();
    const isValid =
        trimmed.length >= MIN_QUESTION_LENGTH && trimmed.length <= MAX_QUESTION_LENGTH;
    const canSubmit = isValid && !isPending && hasReadyDocs && !isQuotaExhausted;

    const handleSubmit = async (e) => {
        e?.preventDefault();
        if (!canSubmit) return;

        const success = await onSend(trimmed);
        if (success) {
            onChange('');
            if (textareaRef.current) {
                textareaRef.current.style.height = '40px';
                textareaRef.current.focus();
            }
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <div className="chat-unified-dock">
            {/* Compact Top Strip: Answer Depth & Toggles */}
            {preferences && onPreferenceChange && (
                <ChatOptionsBar
                    preferences={preferences}
                    onPreferenceChange={onPreferenceChange}
                    disabled={!hasReadyDocs || isPending || isQuotaExhausted}
                />
            )}

            {/* Bottom Input Row */}
            <form onSubmit={handleSubmit} noValidate>
                <div className="chat-input-row">
                    <textarea
                        ref={textareaRef}
                        className="chat-textarea"
                        placeholder={
                            isQuotaExhausted
                                ? 'Daily AI request limit reached.'
                                : hasReadyDocs
                                    ? 'Ask a question about your course materials...'
                                    : 'Upload course documents in the Documents tab first...'
                        }
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={!hasReadyDocs || isPending || isQuotaExhausted}
                        title={isQuotaExhausted ? 'Daily AI request limit reached' : undefined}
                        rows={1}
                        aria-label="Ask a question about course materials"
                    />

                    <span
                        className="d-inline-block"
                        title={isQuotaExhausted ? 'Daily AI request limit reached' : undefined}
                    >
                        <button
                            type="submit"
                            className="btn-chat-send"
                            disabled={!canSubmit}
                            title={
                                isQuotaExhausted
                                    ? 'Daily AI request limit reached'
                                    : isPending
                                        ? 'Generating answer...'
                                        : 'Send question (Enter)'
                            }
                            aria-label="Send question"
                        >
                            {isPending ? (
                                <span
                                    className="spinner-border spinner-border-sm text-white"
                                    role="status"
                                    aria-hidden="true"
                                />
                            ) : (
                                <i className="bi bi-arrow-up fs-6" aria-hidden="true" />
                            )}
                        </button>
                    </span>
                </div>
            </form>
        </div>
    );
}
