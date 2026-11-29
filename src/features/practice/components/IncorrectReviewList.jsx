import { useMemo } from 'react';
import Pagination from '@/components/shared/Pagination';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { formatDate, formatRelativeTime } from '@/utils/formatDate';

function formatResponseTime(seconds) {
    if (seconds == null || Number.isNaN(Number(seconds))) return null;
    const rounded = Math.max(0, Math.round(Number(seconds)));
    if (rounded < 60) return `${rounded}s`;
    const mins = Math.floor(rounded / 60);
    const secs = rounded % 60;
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

/**
 * IncorrectReviewList - Displays missed MCQ questions with explanations
 * and a deduplicated "Practise These Again" launcher (max 50 unique questions).
 */
export default function IncorrectReviewList({
    items = [],
    meta = null,
    isLoading = false,
    isError = false,
    error = null,
    onRetry,
    onPageChange,
    onPractiseMistakes,
    isStartingSession = false,
    onGoToPractice,
}) {
    const safeItems = useMemo(() => (Array.isArray(items) ? items : []), [items]);

    const uniqueQuestionIds = useMemo(() => {
        const ids = safeItems
            .map((item) => item.question?.id || item.question_id)
            .filter(Boolean);
        return Array.from(new Set(ids)).slice(0, 50);
    }, [safeItems]);

    const totalMistakes = meta?.total ?? safeItems.length;

    return (
        <div className="practice-history-view">
            {/* Header & "Practise These Again" Action Bar */}
            <div className="practice-mistakes-bar">
                <div className="min-w-0">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <h2 className="practice-history-header__title mb-0">Review Mistakes</h2>
                        <span className="badge badge-soft-danger text-xs px-2.5 py-1 rounded-pill">
                            {totalMistakes} missed {totalMistakes === 1 ? 'question' : 'questions'}
                        </span>
                    </div>
                    <p className="practice-history-header__sub mb-0">
                        Revisit questions you answered incorrectly and launch a targeted re-practice drill.
                    </p>
                </div>

                <button
                    type="button"
                    disabled={uniqueQuestionIds.length === 0 || isStartingSession}
                    onClick={() => onPractiseMistakes?.(uniqueQuestionIds)}
                    className="practice-mistakes-cta"
                >
                    <i
                        className={`bi ${isStartingSession ? 'bi-hourglass-split' : 'bi-arrow-repeat'}`}
                        aria-hidden="true"
                    />
                    <span>
                        {isStartingSession
                            ? 'Starting Drill...'
                            : `Practise These Again (${uniqueQuestionIds.length})`}
                    </span>
                </button>
            </div>

            <div
                className="alert alert-light border border-light-subtle text-secondary text-xs d-flex align-items-start gap-2 rounded-3 mb-3 py-2.5 px-3"
                role="note"
            >
                <i className="bi bi-info-circle text-primary flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                    Review Mistakes lists multiple-choice and true/false answers only; written answers (Short Answer and Long Answer) are reviewed in the session result.
                </span>
            </div>

            {isLoading ? (
                <div className="practice-history-list placeholder-glow" aria-busy="true" aria-label="Loading incorrect attempts">
                    {[0, 1, 2].map((i) => (
                        <div key={i} className="practice-history-card">
                            <span className="placeholder col-4 mb-3 rounded" style={{ height: 14 }} />
                            <span className="placeholder col-9 mb-3 rounded" style={{ height: 18 }} />
                            <div className="practice-answer-compare">
                                <span className="placeholder col-12 rounded" style={{ height: 48 }} />
                                <span className="placeholder col-12 rounded" style={{ height: 48 }} />
                            </div>
                        </div>
                    ))}
                </div>
            ) : isError ? (
                <ErrorState
                    title="Could not load missed questions"
                    message={error?.message || 'Unable to retrieve incorrect attempts right now.'}
                    onRetry={onRetry}
                    retryLabel="Retry"
                />
            ) : safeItems.length === 0 ? (
                <EmptyState
                    icon="bi-check2-all"
                    iconVariant="success"
                    title="No incorrect attempts to review — great work!"
                    description="Every recorded multiple-choice attempt in this course is currently accurate. Practise new questions to keep sharpening."
                    actionLabel="Practise New Questions"
                    onAction={onGoToPractice}
                />
            ) : (
                <>
                    <div className="practice-history-list">
                        {safeItems.map((item) => {
                            const topicTitle = item.topic?.title || 'General Topic';
                            const timeLabel = formatResponseTime(item.response_time_seconds);
                            const dateLabel = item.answered_at
                                ? formatRelativeTime(item.answered_at) || formatDate(item.answered_at)
                                : '';

                            return (
                                <article key={item.attempt_id} className="practice-history-card">
                                    <div className="practice-history-card__meta">
                                        <div className="d-flex flex-wrap align-items-center gap-2">
                                            <span className="practice-result-pill practice-result-pill--incorrect">
                                                <i className="bi bi-x-circle-fill" aria-hidden="true" />
                                                <span>Incorrect</span>
                                            </span>
                                            <span className="practice-topic-chip">{topicTitle}</span>
                                        </div>

                                        <div className="d-flex align-items-center gap-2 text-muted small" style={{ fontSize: '12px' }}>
                                            {timeLabel && (
                                                <span className="badge bg-light text-secondary border">
                                                    {timeLabel}
                                                </span>
                                            )}
                                            {dateLabel && <span>{dateLabel}</span>}
                                        </div>
                                    </div>

                                    <h3 className="practice-history-card__question">
                                        {item.question?.question_text}
                                    </h3>

                                    <div className="practice-answer-compare">
                                        <div className="practice-answer-box practice-answer-box--incorrect">
                                            <span className="practice-answer-box__label">Your Answer</span>
                                            <span className="practice-answer-box__text">
                                                {item.answer?.selected_option?.option_text || '—'}
                                            </span>
                                        </div>

                                        <div className="practice-answer-box practice-answer-box--correct">
                                            <span className="practice-answer-box__label">Correct Answer</span>
                                            <span className="practice-answer-box__text">
                                                {item.answer?.correct_option?.option_text || '—'}
                                            </span>
                                        </div>
                                    </div>

                                    {item.question?.explanation && (
                                        <div className="practice-explanation-note">
                                            <strong className="text-dark">Explanation:</strong>{' '}
                                            {item.question.explanation}
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>

                    {meta && (
                        <div className="mt-3">
                            <Pagination
                                page={meta.page}
                                totalPages={meta.total_pages}
                                total={meta.total}
                                limit={meta.limit}
                                hasNext={meta.has_next}
                                hasPrev={meta.has_prev}
                                onPageChange={onPageChange}
                            />
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
