import { REVIEW_STATUSES } from '../constants';
import { useReviewPastPaper } from '../hooks/usePastPaperMutations';

/**
 * Inline quick review action buttons for a question row, card, or modal.
 */
export default function QuestionReviewActions({ courseId, question, compact = false }) {
    const reviewMutation = useReviewPastPaper(courseId);

    const isPending = reviewMutation.isPending;
    const activeStatus = question.review_status;

    const handleSetStatus = (newStatus) => {
        if (activeStatus === newStatus || isPending) return;
        reviewMutation.mutate({ id: question.id, review_status: newStatus });
    };

    if (activeStatus === REVIEW_STATUSES.PENDING) {
        return (
            <div className="pp-review-actions">
                <button
                    type="button"
                    className="btn btn-outline-danger pp-action-btn"
                    onClick={() => handleSetStatus(REVIEW_STATUSES.REJECTED)}
                    disabled={isPending}
                    title="Reject this extracted question"
                    aria-label="Reject question"
                >
                    Reject
                </button>
                <button
                    type="button"
                    className="btn btn-primary pp-action-btn shadow-2xs"
                    onClick={() => handleSetStatus(REVIEW_STATUSES.REVIEWED)}
                    disabled={isPending}
                    title="Confirm question for practice drills"
                >
                    {isPending ? (
                        <span
                            className="spinner-border spinner-border-sm"
                            style={{ width: 10, height: 10, borderWidth: 1.5 }}
                        />
                    ) : (
                        <i className="bi bi-check-lg" aria-hidden="true" />
                    )}
                    <span>{compact ? 'Confirm' : 'Confirm Question'}</span>
                </button>
            </div>
        );
    }

    if (activeStatus === REVIEW_STATUSES.REVIEWED) {
        return (
            <div className="pp-review-actions">
                <span className="badge badge-soft-success text-2xs d-inline-flex align-items-center gap-1 py-1 px-2 fw-semibold">
                    <i className="bi bi-check-circle-fill" aria-hidden="true" />
                    <span>Confirmed</span>
                </span>
                <button
                    type="button"
                    className="btn btn-ghost btn-sm text-2xs py-0.5 px-1.5 text-muted hover-text-danger"
                    onClick={() => handleSetStatus(REVIEW_STATUSES.REJECTED)}
                    disabled={isPending}
                    title="Change to rejected"
                >
                    <i className="bi bi-x-circle me-1" aria-hidden="true" />
                    <span>Reject</span>
                </button>
            </div>
        );
    }

    return (
        <div className="pp-review-actions">
            <span className="badge badge-soft-danger text-2xs d-inline-flex align-items-center gap-1 py-1 px-2 fw-semibold">
                <i className="bi bi-x-circle-fill" aria-hidden="true" />
                <span>Rejected</span>
            </span>
            <button
                type="button"
                className="btn btn-ghost btn-sm text-2xs py-0.5 px-1.5 text-muted"
                onClick={() => handleSetStatus(REVIEW_STATUSES.REVIEWED)}
                disabled={isPending}
                title="Mark as confirmed/reviewed"
            >
                <i className="bi bi-arrow-counterclockwise text-primary me-1" aria-hidden="true" />
                <span>Reconsider</span>
            </button>
        </div>
    );
}
