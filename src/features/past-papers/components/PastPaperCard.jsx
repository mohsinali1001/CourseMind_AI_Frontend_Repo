import { QUESTION_TYPE_CONFIG, REVIEW_STATUS_CONFIG } from '../constants';
import QuestionTopicChips from './QuestionTopicChips';
import QuestionReviewActions from './QuestionReviewActions';
import ConfidenceBadge from '@/components/shared/ConfidenceBadge';

/**
 * Mobile responsive stacked card for a single question (< 992px).
 */
export default function PastPaperCard({
    courseId,
    question,
    documents = [],
    courseTopics = [],
    onViewDetail,
    onEdit,
    onDelete,
    onManageTopics,
}) {
    const doc = documents.find((d) => d.id === question.document_id);
    const typeConfig = QUESTION_TYPE_CONFIG[question.question_type] || QUESTION_TYPE_CONFIG.unknown;
    const statusConfig = REVIEW_STATUS_CONFIG[question.review_status] || REVIEW_STATUS_CONFIG.pending;
    const docTitle = doc?.title || doc?.original_filename || 'Past Paper Document';

    return (
        <div className="card border shadow-2xs rounded-4 p-3.5 bg-white mb-2.5">
            {/* Top row: Q# & badges */}
            <div className="d-flex align-items-center justify-content-between gap-2 mb-2 flex-wrap">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className="fw-bold text-primary font-monospace text-sm">
                        {question.question_number || 'Question'}
                    </span>
                    <span className={`badge ${typeConfig.badgeClass} text-2xs`}>
                        {typeConfig.shortLabel}
                    </span>
                    {question.marks !== null && question.marks !== undefined && (
                        <span className="badge badge-soft-neutral text-2xs">
                            {question.marks} pts
                        </span>
                    )}
                    {question.paper_year && (
                        <span className="text-secondary text-xs">
                            ({question.paper_year})
                        </span>
                    )}
                    <ConfidenceBadge confidence={question.extraction_confidence} />
                </div>

                <span className={`badge ${statusConfig.badgeClass} text-2xs d-inline-flex align-items-center gap-1`}>
                    <span
                        className="rounded-circle d-inline-block"
                        style={{ width: 6, height: 6, backgroundColor: statusConfig.dotColor }}
                    />
                    {statusConfig.label}
                </span>
            </div>

            {/* Prompt */}
            <p
                className="text-dark text-sm fw-medium mb-2 line-clamp-3"
                style={{ cursor: 'pointer', lineHeight: 1.45 }}
                onClick={() => onViewDetail(question)}
            >
                {question.question_text}
            </p>

            {/* Citation */}
            <div className="mb-2.5 text-xs text-muted text-truncate" title={docTitle}>
                <i className="bi bi-file-earmark-pdf me-1" />
                {docTitle}
                {question.page_number ? ` • p. ${question.page_number}` : ''}
            </div>

            {/* Topics */}
            <div className="mb-3">
                <QuestionTopicChips
                    questionTopics={question.topics}
                    courseTopics={courseTopics}
                    onManageTopics={() => onManageTopics(question)}
                    maxVisible={3}
                />
            </div>

            {/* Bottom action bar */}
            <div className="d-flex align-items-center justify-content-between pt-2 border-top flex-wrap gap-2">
                <QuestionReviewActions courseId={courseId} question={question} />

                <div className="d-flex align-items-center gap-1">
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm py-1 px-2 text-xs text-muted"
                        onClick={() => onViewDetail(question)}
                    >
                        View
                    </button>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm py-1 px-2 text-xs text-muted"
                        onClick={() => onEdit(question)}
                    >
                        Edit
                    </button>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm py-1 px-2 text-xs text-danger"
                        onClick={() => onDelete(question)}
                        aria-label="Delete question"
                    >
                        <i className="bi bi-trash3" />
                    </button>
                </div>
            </div>
        </div>
    );
}
