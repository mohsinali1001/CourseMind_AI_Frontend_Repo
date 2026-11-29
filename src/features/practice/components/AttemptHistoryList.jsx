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
 * AttemptHistoryList - Displays paginated MCQ practice attempt history (Stage 11B).
 */
export default function AttemptHistoryList({
    items = [],
    meta = null,
    isLoading = false,
    isError = false,
    error = null,
    onRetry,
    onPageChange,
    onGoToPractice,
}) {
    const safeItems = Array.isArray(items) ? items : [];

    return (
        <div className="practice-history-view">
            {/* Editorial Header */}
            <div className="practice-history-header">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                    <h2 className="practice-history-header__title">Attempt History</h2>
                    <span className="badge badge-soft-neutral text-xs px-2.5 py-1 rounded-pill">
                        MCQ &amp; True/False
                    </span>
                </div>
                <p className="practice-history-header__sub">
                    Review your past multiple-choice and true/false practice attempts, answer accuracy, and response times.
                </p>
            </div>

            <div
                className="alert alert-light border border-light-subtle text-secondary text-xs d-flex align-items-start gap-2 rounded-3 mb-3 py-2.5 px-3"
                role="note"
            >
                <i className="bi bi-info-circle text-primary flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                    History lists multiple-choice and true/false answers only; written answers (Short Answer and Long Answer) are reviewed in the session result.
                </span>
            </div>

            {isLoading ? (
                <div className="practice-history-list placeholder-glow" aria-busy="true" aria-label="Loading attempt history">
                    {[0, 1, 2, 3].map((i) => (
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
                    title="Could not load attempt history"
                    message={error?.message || 'Unable to retrieve past attempts right now.'}
                    onRetry={onRetry}
                    retryLabel="Retry"
                />
            ) : safeItems.length === 0 ? (
                <EmptyState
                    icon="bi-clock-history"
                    iconVariant="neutral"
                    title="No practice attempts recorded yet"
                    description="Complete a multiple-choice practice session to see your attempt history and response times here."
                    actionLabel="Go to Practice Modes"
                    onAction={onGoToPractice}
                />
            ) : (
                <>
                    <div className="practice-history-list">
                        {safeItems.map((item) => {
                            const isCorrect = Boolean(item.answer?.is_correct);
                            const topicTitle = item.topic?.title || 'General Topic';
                            const timeLabel = formatResponseTime(item.response_time_seconds);
                            const dateLabel = item.answered_at
                                ? formatRelativeTime(item.answered_at) || formatDate(item.answered_at)
                                : '';

                            return (
                                <article key={item.attempt_id} className="practice-history-card">
                                    {/* Top Metadata Row */}
                                    <div className="practice-history-card__meta">
                                        <div className="d-flex flex-wrap align-items-center gap-2">
                                            <span
                                                className={`practice-result-pill ${
                                                    isCorrect
                                                        ? 'practice-result-pill--correct'
                                                        : 'practice-result-pill--incorrect'
                                                }`}
                                            >
                                                <i
                                                    className={`bi ${
                                                        isCorrect ? 'bi-check-circle-fill' : 'bi-x-circle-fill'
                                                    }`}
                                                    aria-hidden="true"
                                                />
                                                <span>{isCorrect ? 'Correct' : 'Incorrect'}</span>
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

                                    {/* Question Text */}
                                    <h3 className="practice-history-card__question">
                                        {item.question?.question_text}
                                    </h3>

                                    {/* Answer Comparison Strip */}
                                    <div className="practice-answer-compare">
                                        <div
                                            className={`practice-answer-box ${
                                                isCorrect
                                                    ? 'practice-answer-box--correct'
                                                    : 'practice-answer-box--incorrect'
                                            }`}
                                        >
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
