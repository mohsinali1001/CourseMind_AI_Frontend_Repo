import { REVIEW_STATUSES } from '../constants';
import { useReviewPastPaper } from '../hooks/usePastPaperMutations';

/**
 * Inline quick review action buttons for a question row or card.
 * Handles transitions:
 *  - Pending -> Reviewed or Rejected
 *  - Reviewed -> Rejected or Reconsider (Pending)
 *  - Rejected -> Reviewed or Reconsider (Pending)
 */
export default function QuestionReviewActions({ courseId, question }) {
    const reviewMutation = useReviewPastPaper(courseId);

    const isPending = reviewMutation.isPending;
    const activeStatus = question.review_status;

    const handleSetStatus = (newStatus) => {
        if (activeStatus === newStatus || isPending) return;
        reviewMutation.mutate({ id: question.id, review_status: newStatus });
    };

    if (activeStatus === REVIEW_STATUSES.PENDING) {
        return (
            <div className="d-inline-flex align-items-center gap-1">
                <button
                    type="button"
                    className="btn btn-sm btn-outline-success py-0.5 px-2 text-xs rounded-2 d-inline-flex align-items-center gap-1"
                    onClick={() => handleSetStatus(REVIEW_STATUSES.REVIEWED)}
                    disabled={isPending}
                    title="Mark question as reviewed"
                >
                    <i className="bi bi-check-lg" />
                    <span>Review</span>
                </button>
                <button
                    type="button"
                    className="btn btn-sm btn-outline-danger py-0.5 px-1.5 text-xs rounded-2"
                    onClick={() => handleSetStatus(REVIEW_STATUSES.REJECTED)}
                    disabled={isPending}
                    title="Reject question"
                    aria-label="Reject question"
                >
                    <i className="bi bi-x-lg" />
                </button>
            </div>
        );
    }

    if (activeStatus === REVIEW_STATUSES.REVIEWED) {
        return (
            <div className="d-inline-flex align-items-center gap-1">
                <button
                    type="button"
                    className="btn btn-ghost btn-sm text-xs py-0.5 px-1.5 text-muted"
                    onClick={() => handleSetStatus(REVIEW_STATUSES.REJECTED)}
                    disabled={isPending}
                    title="Change to rejected"
                >
                    <i className="bi bi-x-circle text-danger me-1" />
                    <span>Reject</span>
                </button>
            </div>
        );
    }

    // Rejected state
    return (
        <div className="d-inline-flex align-items-center gap-1">
            <button
                type="button"
                className="btn btn-ghost btn-sm text-xs py-0.5 px-1.5 text-muted"
                onClick={() => handleSetStatus(REVIEW_STATUSES.REVIEWED)}
                disabled={isPending}
                title="Mark as reviewed"
            >
                <i className="bi bi-check-circle text-success me-1" />
                <span>Reconsider</span>
            </button>
        </div>
    );
}
