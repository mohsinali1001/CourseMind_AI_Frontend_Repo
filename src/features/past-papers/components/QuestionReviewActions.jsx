import { REVIEW_STATUSES } from '../constants';
import { useReviewPastPaper } from '../hooks/usePastPaperMutations';

/**
 * Inline quick review action buttons for a question row, card, or modal.
 * Matches Stitch AI review workflow:
 *  - Pending -> Quick "Reject" or "Confirm Question"
 *  - Reviewed -> Confirmed indicator with quick switch to Reject
 *  - Rejected -> Rejected indicator with quick switch to Reconsider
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
            <div className="d-inline-flex align-items-center gap-1.5">
                <button
                    type="button"
                    className="btn btn-sm btn-outline-danger py-1 px-2.5 text-xs rounded-2 fw-medium"
                    onClick={() => handleSetStatus(REVIEW_STATUSES.REJECTED)}
                    disabled={isPending}
                    title="Reject this extracted question"
                    aria-label="Reject question"
                >
                    Reject
                </button>
                <button
                    type="button"
                    className="btn btn-sm btn-primary py-1 px-3 text-xs rounded-2 d-inline-flex align-items-center gap-1 fw-semibold shadow-2xs"
                    onClick={() => handleSetStatus(REVIEW_STATUSES.REVIEWED)}
                    disabled={isPending}
                    title="Confirm question for practice drills"
                >
                    {isPending ? (
                        <span className="spinner-border spinner-border-sm" style={{ width: 10, height: 10, borderWidth: 1.5 }} />
                    ) : (
                        <i className="bi bi-check-lg" />
                    )}
                    <span>{compact ? 'Confirm' : 'Confirm Question'}</span>
                </button>
            </div>
        );
    }

    if (activeStatus === REVIEW_STATUSES.REVIEWED) {
        return (
            <div className="d-inline-flex align-items-center gap-1.5">
                <span className="badge badge-soft-success text-2xs d-inline-flex align-items-center gap-1 py-1 px-2 fw-semibold">
                    <i className="bi bi-check-circle-fill" />
                    <span>Confirmed</span>
                </span>
                <button
                    type="button"
                    className="btn btn-ghost btn-sm text-2xs py-0.5 px-1.5 text-muted hover-text-danger"
                    onClick={() => handleSetStatus(REVIEW_STATUSES.REJECTED)}
                    disabled={isPending}
                    title="Change to rejected"
                >
                    <i className="bi bi-x-circle me-1" />
                    <span>Reject</span>
                </button>
            </div>
        );
    }

    // Rejected state
    return (
        <div className="d-inline-flex align-items-center gap-1.5">
            <span className="badge badge-soft-danger text-2xs d-inline-flex align-items-center gap-1 py-1 px-2 fw-semibold">
                <i className="bi bi-x-circle-fill" />
                <span>Rejected</span>
            </span>
            <button
                type="button"
                className="btn btn-ghost btn-sm text-2xs py-0.5 px-1.5 text-muted"
                onClick={() => handleSetStatus(REVIEW_STATUSES.REVIEWED)}
                disabled={isPending}
                title="Mark as confirmed/reviewed"
            >
                <i className="bi bi-arrow-counterclockwise text-primary me-1" />
                <span>Reconsider</span>
            </button>
        </div>
    );
}
