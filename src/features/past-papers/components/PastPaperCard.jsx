import { QUESTION_TYPE_CONFIG, REVIEW_STATUS_CONFIG } from '../constants';
import QuestionTopicChips from './QuestionTopicChips';
import QuestionReviewActions from './QuestionReviewActions';
import ConfidenceBadge from '@/components/shared/ConfidenceBadge';
import DifficultyBadge from '@/features/ml/components/DifficultyBadge';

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
        <div className="pp-mobile-card">
            {/* Top meta row */}
            <div className="d-flex align-items-center justify-content-between gap-2 mb-2 flex-wrap">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className="fw-bold text-primary font-monospace text-sm text-nowrap">
                        {question.question_number || 'Question'}
                    </span>
                    <span className={`badge ${typeConfig.badgeClass} text-2xs text-nowrap`}>
                        {typeConfig.shortLabel}
                    </span>
                    {question.marks !== null && question.marks !== undefined && (
                        <span className="badge badge-soft-neutral text-2xs text-nowrap">
                            {question.marks} pts
                        </span>
                    )}
                    {question.paper_year && (
                        <span className="text-secondary text-xs text-nowrap">
                            {question.paper_year}
                        </span>
                    )}
                    <ConfidenceBadge confidence={question.extraction_confidence} />
                    <DifficultyBadge
                        difficulty={question.predicted_difficulty}
                        confidence={question.difficulty_confidence}
                        modelVersion={question.difficulty_model_version}
                    />
                </div>

                <span className={`badge ${statusConfig.badgeClass} text-2xs d-inline-flex align-items-center gap-1 text-nowrap`}>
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
                <i className="bi bi-file-earmark-pdf me-1" aria-hidden="true" />
                {docTitle}
                {question.page_number ? ` • p. ${question.page_number}` : ''}
            </div>

            {/* Topics */}
            <div className="mb-3">
                <QuestionTopicChips
                    courseId={courseId}
                    questionId={question.id}
                    questionTopics={question.topics}
                    courseTopics={courseTopics}
                    onManageTopics={() => onManageTopics(question)}
                    maxVisible={3}
                />
            </div>

            {/* Bottom action bar */}
            <div
                className="d-flex align-items-center justify-content-between flex-wrap gap-2"
                style={{ paddingTop: 12, borderTop: '1px solid #F1F4F9' }}
            >
                <QuestionReviewActions courseId={courseId} question={question} compact />

                <div className="d-inline-flex align-items-center gap-1">
                    <button
                        type="button"
                        className="pp-icon-btn"
                        onClick={() => onViewDetail(question)}
                        title="View question details"
                        aria-label="View details"
                    >
                        <i className="bi bi-eye" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className="pp-icon-btn"
                        onClick={() => onEdit(question)}
                        title="Edit question"
                        aria-label="Edit question"
                    >
                        <i className="bi bi-pencil" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className="pp-icon-btn is-danger text-danger"
                        onClick={() => onDelete(question)}
                        title="Delete question"
                        aria-label="Delete question"
                    >
                        <i className="bi bi-trash3" aria-hidden="true" />
                    </button>
                </div>
            </div>
        </div>
    );
}
