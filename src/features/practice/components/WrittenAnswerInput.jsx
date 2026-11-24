import { useState } from 'react';
import Button from '@/components/ui/Button';
import { MAX_WRITTEN_ANSWER_LENGTH } from '../constants';

/**
 * WrittenAnswerInput - Multiline academic text response editor for Short & Long Answer questions.
 * Includes character counter, validation, lock indicator upon submission, and responsive layout.
 */
export default function WrittenAnswerInput({
    value = '',
    onChange,
    onSubmit,
    isSubmitting = false,
    hasSubmitted = false,
    submittedResponse = null,
    submittedAt = null,
    maxChars = MAX_WRITTEN_ANSWER_LENGTH,
    questionType = 'short_answer',
}) {
    const [localText, setLocalText] = useState(value || submittedResponse || '');

    const currentText = hasSubmitted ? (submittedResponse || localText) : localText;
    const charCount = (currentText || '').length;
    const isOverLimit = charCount > maxChars;
    const isShort = questionType === 'short_answer';

    const handleChange = (e) => {
        if (hasSubmitted) return;
        const text = e.target.value;
        setLocalText(text);
        onChange?.(text);
    };

    const handleSubmit = (e) => {
        e?.preventDefault();
        if (hasSubmitted || isSubmitting || !localText.trim() || isOverLimit) return;
        onSubmit?.(localText.trim());
    };

    const formattedTime = submittedAt
        ? new Date(submittedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
        : null;

    return (
        <div className="d-flex flex-col flex-column bg-white border border-line rounded-4 shadow-2xs overflow-hidden h-100">
            {/* Header: Title and Status Badge */}
            <div className="px-4 py-3 border-bottom border-line bg-light d-flex align-items-center justify-content-between flex-shrink-0">
                <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-pencil-square text-secondary fs-6" aria-hidden="true" />
                    <h3 className="fs-6 fw-bold text-dark mb-0">Student Written Response</h3>
                </div>

                {hasSubmitted ? (
                    <span className="badge badge-soft-warning rounded-pill text-2xs fw-semibold px-2.5 py-1 d-inline-flex align-items-center gap-1.5 border border-warning-subtle">
                        <i className="bi bi-clock-history text-warning-emphasis" aria-hidden="true" />
                        <span>Pending Review</span>
                    </span>
                ) : (
                    <span className="badge badge-soft-neutral rounded-pill text-2xs fw-medium px-2 py-0.5 text-secondary">
                        Drafting Answer
                    </span>
                )}
            </div>

            {/* Editor Body */}
            <div className="p-4 flex-grow-1 d-flex flex-column justify-content-between gap-3">
                <div className="flex-grow-1 position-relative">
                    <label htmlFor="student-written-textarea" className="visually-hidden">
                        Your written answer
                    </label>
                    <textarea
                        id="student-written-textarea"
                        className={`form-control text-xs p-3.5 rounded-3 border bg-white ${
                            hasSubmitted ? 'bg-light text-secondary' : 'bg-white text-dark'
                        } ${isOverLimit ? 'is-invalid border-danger' : 'border-light-subtle'}`}
                        style={{
                            minHeight: isShort ? '180px' : '300px',
                            resize: hasSubmitted ? 'none' : 'vertical',
                            lineHeight: '1.65',
                            fontFamily: 'inherit',
                        }}
                        placeholder={
                            isShort
                                ? 'Write a concise answer (1–3 sentences) summarizing key principles…'
                                : 'Compose a comprehensive answer explaining key concepts, mechanisms, and analysis…'
                        }
                        value={currentText}
                        onChange={handleChange}
                        readOnly={hasSubmitted || isSubmitting}
                        maxLength={maxChars}
                    />
                </div>

                {/* Footer: Lock Info, Character Counter, and Submit Action */}
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-1 border-top border-light-subtle flex-shrink-0">
                    <div className="d-flex align-items-center gap-1.5 text-2xs text-muted">
                        {hasSubmitted ? (
                            <>
                                <i className="bi bi-lock-fill text-muted" aria-hidden="true" />
                                <span>
                                    Submitted and recorded{formattedTime ? ` at ${formattedTime}` : ''}
                                </span>
                            </>
                        ) : (
                            <span>
                                {isShort
                                    ? 'Expected: 1–2 key conceptual points'
                                    : 'Expected: detailed analytical breakdown'}
                            </span>
                        )}
                    </div>

                    <div className="d-flex align-items-center gap-3">
                        <span
                            className={`font-monospace text-2xs ${
                                isOverLimit ? 'text-danger fw-bold' : 'text-muted'
                            }`}
                        >
                            {charCount.toLocaleString()} / {maxChars.toLocaleString()} chars
                        </span>

                        {!hasSubmitted && (
                            <Button
                                type="button"
                                variant="primary"
                                size="sm"
                                className="text-xs px-3.5 py-1.5 rounded-3 shadow-2xs d-inline-flex align-items-center gap-1.5"
                                onClick={handleSubmit}
                                disabled={!localText.trim() || isSubmitting || isOverLimit}
                            >
                                {isSubmitting ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                                        <span>Submitting…</span>
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-send-fill text-2xs" aria-hidden="true" />
                                        <span>Submit Answer</span>
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
