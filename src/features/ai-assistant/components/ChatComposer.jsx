import { useRef, useEffect } from 'react';
import { MIN_QUESTION_LENGTH, MAX_QUESTION_LENGTH } from '../constants';
import ChatOptionsBar from './ChatOptionsBar';

/**
 * ChatComposer - Polished input dock with auto-resizing textarea,
 * integrated ChatOptionsBar, character count badge, keyboard shortcut hints, and animated gradient send trigger.
 */
export default function ChatComposer({
    value = '',
    onChange,
    onSend,
    isPending = false,
    hasReadyDocs = true,
    preferences,
    onPreferenceChange,
    courseCode = '',
}) {
    const textareaRef = useRef(null);

    // Auto-resize textarea height based on content
    useEffect(() => {
        const textarea = textareaRef.current;
        if (!textarea) return;
        textarea.style.height = 'auto';
        const scrollHeight = textarea.scrollHeight;
        textarea.style.height = `${Math.min(Math.max(scrollHeight, 44), 160)}px`;
    }, [value]);

    const trimmed = value.trim();
    const isValid = trimmed.length >= MIN_QUESTION_LENGTH && trimmed.length <= MAX_QUESTION_LENGTH;
    const canSubmit = isValid && !isPending && hasReadyDocs;

    const handleSubmit = async (e) => {
        e?.preventDefault();
        if (!canSubmit) return;

        const success = await onSend(trimmed);
        if (success) {
            onChange('');
            if (textareaRef.current) {
                textareaRef.current.style.height = '44px';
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
        <div className="chat-composer-container">
            {/* Options Bar above message input */}
            {preferences && onPreferenceChange && (
                <ChatOptionsBar
                    preferences={preferences}
                    onPreferenceChange={onPreferenceChange}
                    courseCode={courseCode}
                    disabled={!hasReadyDocs || isPending}
                />
            )}

            <form onSubmit={handleSubmit} noValidate>
                <div className="chat-input-box d-flex align-items-end gap-2">
                    {/* Multiline auto-resizing textarea */}
                    <textarea
                        ref={textareaRef}
                        className="form-control bg-transparent border-0 shadow-none chat-textarea p-0 ps-1"
                        style={{
                            resize: 'none',
                            maxHeight: 160,
                        }}
                        placeholder={
                            hasReadyDocs
                                ? 'Ask a question about your course materials... (Press Enter to send)'
                                : 'Upload course documents in the Documents tab first...'
                        }
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={!hasReadyDocs || isPending}
                        rows={1}
                        aria-label="Ask a question about course materials"
                    />

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="btn-chat-send"
                        disabled={!canSubmit}
                        title={isPending ? 'Generating answer...' : 'Send question (Enter)'}
                        aria-label="Send question"
                    >
                        {isPending ? (
                            <span className="spinner-border spinner-border-sm text-white" role="status" aria-hidden="true" />
                        ) : (
                            <i className="bi bi-arrow-up fs-6" aria-hidden="true" />
                        )}
                    </button>
                </div>

                {/* Subtext and Character counter */}
                <div className="d-flex align-items-center justify-content-between px-1 mt-2 flex-wrap gap-2">
                    <span className="text-secondary text-2xs d-inline-flex align-items-center gap-1.5">
                        <i className="bi bi-keyboard text-muted" aria-hidden="true" />
                        <span>
                            Press <kbd className="bg-light border text-secondary px-1.5 py-0.5 rounded shadow-2xs font-monospace">Enter ↵</kbd> to send,{' '}
                            <kbd className="bg-light border text-secondary px-1.5 py-0.5 rounded shadow-2xs font-monospace">Shift + Enter</kbd> for newline
                        </span>
                    </span>
                    <span className={`badge rounded-pill px-2.5 py-0.5 text-2xs fw-medium ${
                        value.length > MAX_QUESTION_LENGTH ? 'badge-soft-danger text-danger' : 'badge-soft-neutral text-secondary'
                    }`}>
                        {value.length.toLocaleString()} / {MAX_QUESTION_LENGTH.toLocaleString()}
                    </span>
                </div>
            </form>
        </div>
    );
}
