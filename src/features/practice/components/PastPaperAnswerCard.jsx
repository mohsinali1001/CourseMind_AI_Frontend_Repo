import Button from '@/components/ui/Button';
import { MAX_WRITTEN_ANSWER_LENGTH } from '../constants';

/**
 * PastPaperAnswerCard - Stage F10A written response input for official past-paper questions.
 * Displays exam metadata, spacious textarea with character counter (1–20,000 chars),
 * and calm "Saved. This answer is not marked." confirmation after submission.
 */
export default function PastPaperAnswerCard({
    question,
    value = '',
    onChange,
    onSubmit,
    isSubmitting = false,
    hasSubmitted = false,
    submittedResponse = '',
    submittedAt = null,
}) {
    const activeText = hasSubmitted ? submittedResponse || value : value;
    const charCount = activeText.length;
    const isOverLimit = charCount > MAX_WRITTEN_ANSWER_LENGTH;
    const isEmpty = !activeText.trim();

    const handleFormSubmit = (e) => {
        e.preventDefault();
        if (hasSubmitted || isSubmitting || isEmpty || isOverLimit) return;
        onSubmit(activeText.trim());
    };

    const formatTimestamp = (isoString) => {
        if (!isoString) return 'Just now';
        try {
            return new Date(isoString).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
            });
        } catch {
            return 'Recorded';
        }
    };

    const firstTopic = question?.topics?.[0]?.title;

    return (
        <div className="d-flex flex-column gap-3">
            {/* Exam Metadata Strip */}
            <div className="d-flex flex-wrap align-items-center gap-2">
                {(question?.paper_year || question?.document_title) && (
                    <span className="badge badge-soft-primary rounded-2 px-2.5 py-1 text-2xs fw-semibold d-inline-flex align-items-center gap-1">
                        <i className="bi bi-mortarboard" aria-hidden="true" />
                        <span>
                            {question.paper_year && question.document_title
                                ? `${question.paper_year} • ${question.document_title}`
                                : question.paper_year
                                  ? `${question.paper_year} Exam`
                                  : question.document_title}
                        </span>
                    </span>
                )}

                {question?.question_number && (
                    <span className="badge bg-white text-secondary border border-light-subtle rounded-2 px-2.5 py-1 text-2xs fw-medium">
                        Question {question.question_number}
                    </span>
                )}

                {question?.page_number != null && (
                    <span className="badge bg-white text-secondary border border-light-subtle rounded-2 px-2.5 py-1 text-2xs fw-medium">
                        Page {question.page_number}
                    </span>
                )}

                {question?.marks != null && (
                    <span className="badge bg-white text-dark border border-light-subtle rounded-2 px-2.5 py-1 text-2xs fw-bold">
                        {question.marks} {Number(question.marks) === 1 ? 'Mark' : 'Marks'}
                    </span>
                )}

                {firstTopic && (
                    <span className="badge bg-white text-dark border border-light-subtle rounded-2 px-2.5 py-1 text-2xs fw-medium d-inline-flex align-items-center gap-1">
                        <i className="bi bi-diagram-2 text-primary" aria-hidden="true" />
                        <span>{firstTopic}</span>
                    </span>
                )}
            </div>

            {/* Written Response Form */}
            <form
                onSubmit={handleFormSubmit}
                className="card border border-line rounded-4 bg-white shadow-2xs p-4"
            >
                <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                    <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-pencil-square text-primary" aria-hidden="true" />
                        <h3 className="fs-6 fw-bold text-dark mb-0">Your Written Response</h3>
                    </div>

                    {hasSubmitted ? (
                        <span className="badge badge-soft-warning rounded-pill px-2.5 py-1 text-2xs fw-semibold d-inline-flex align-items-center gap-1 border border-warning-subtle">
                            <i className="bi bi-clock-history" aria-hidden="true" />
                            <span>Needs Review</span>
                        </span>
                    ) : (
                        <span className="text-2xs text-secondary fw-medium">
                            Write your full exam-style solution
                        </span>
                    )}
                </div>

                <textarea
                    className={`form-control text-sm lh-base rounded-3 p-3 ${
                        hasSubmitted
                            ? 'bg-light border-light-subtle text-dark'
                            : 'bg-white border-line focus-ring'
                    } ${isOverLimit ? 'is-invalid' : ''}`}
                    rows={8}
                    value={activeText}
                    onChange={(e) => onChange?.(e.target.value)}
                    disabled={hasSubmitted || isSubmitting}
                    readOnly={hasSubmitted}
                    placeholder="Write your past-paper solution here. Use clear steps, definitions, and formulas as expected in the exam..."
                    aria-label="Past-paper written answer"
                    style={{ resize: hasSubmitted ? 'none' : 'vertical', minHeight: 210 }}
                />

                {isOverLimit && (
                    <div className="invalid-feedback d-block text-xs mt-1">
                        Response exceeds the {MAX_WRITTEN_ANSWER_LENGTH.toLocaleString()} character limit.
                    </div>
                )}

                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3 pt-2 border-top border-light-subtle">
                    <div className="d-flex align-items-center gap-2 text-2xs text-secondary">
                        {hasSubmitted ? (
                            <span className="d-inline-flex align-items-center gap-1.5 text-dark fw-medium">
                                <i className="bi bi-lock-fill text-primary" aria-hidden="true" />
                                <span>Saved at {formatTimestamp(submittedAt)}</span>
                            </span>
                        ) : (
                            <span>Ungraded written exam practice</span>
                        )}
                    </div>

                    <div className="d-flex align-items-center gap-3 ms-auto">
                        <span
                            className={`text-2xs font-monospace ${
                                isOverLimit ? 'text-danger fw-bold' : 'text-secondary'
                            }`}
                        >
                            {charCount.toLocaleString()} / {MAX_WRITTEN_ANSWER_LENGTH.toLocaleString()} chars
                        </span>

                        {!hasSubmitted && (
                            <Button
                                type="submit"
                                variant="primary"
                                size="sm"
                                className="text-xs px-3.5 py-2 shadow-2xs d-inline-flex align-items-center gap-2 fw-semibold"
                                disabled={isEmpty || isOverLimit || isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <span
                                            className="spinner-border spinner-border-sm"
                                            role="status"
                                            aria-hidden="true"
                                        />
                                        <span>Saving…</span>
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-check2-circle" aria-hidden="true" />
                                        <span>Submit Answer</span>
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </div>

                {/* Mandatory Calm Confirmation Banner after Submit */}
                {hasSubmitted && (
                    <div
                        className="mt-3 p-3 rounded-3 bg-light border border-light-subtle d-flex align-items-center gap-2.5 text-xs text-dark"
                        role="status"
                        aria-live="polite"
                    >
                        <i className="bi bi-check-circle-fill text-success fs-5 flex-shrink-0" aria-hidden="true" />
                        <div>
                            <span className="fw-bold">Saved. This answer is not marked.</span>
                            <span className="text-secondary ms-1">
                                Your response is recorded with status <code>needs_review</code> for self-assessment.
                            </span>
                        </div>
                    </div>
                )}
            </form>
        </div>
    );
}
