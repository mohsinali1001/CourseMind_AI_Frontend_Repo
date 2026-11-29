import { QUESTION_TYPE_CONFIG, REVIEW_STATUS_CONFIG } from '../constants';
import QuestionTopicChips from './QuestionTopicChips';
import QuestionReviewActions from './QuestionReviewActions';
import ConfidenceBadge from '@/components/shared/ConfidenceBadge';
import DifficultyBadge from '@/features/ml/components/DifficultyBadge';

/**
 * Single desktop table row for a past-paper question.
 */
export default function PastPaperRow({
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
        <tr className="hover-row">
            {/* Q# */}
            <td className="font-monospace fw-bold text-primary text-sm text-nowrap">
                {question.question_number || '—'}
            </td>

            {/* Prompt & Source citation */}
            <td>
                <div className="d-flex flex-column gap-1.5 min-w-0">
                    <p
                        className="mb-0 text-dark text-sm fw-medium line-clamp-2"
                        style={{ cursor: 'pointer', lineHeight: 1.45 }}
                        onClick={() => onViewDetail(question)}
                        title={question.question_text}
                    >
                        {question.question_text}
                    </p>
                    <div className="d-flex align-items-center gap-2 flex-wrap text-xs text-muted">
                        <span
                            className="badge badge-soft-neutral text-truncate"
                            style={{ maxWidth: 200 }}
                            title={docTitle}
                        >
                            <i className="bi bi-file-earmark-pdf me-1" aria-hidden="true" />
                            {docTitle}
                            {question.page_number ? ` • p. ${question.page_number}` : ''}
                        </span>
                        <ConfidenceBadge confidence={question.extraction_confidence} />
                    </div>
                </div>
            </td>

            {/* Type */}
            <td className="text-nowrap">
                <span className={`badge ${typeConfig.badgeClass} text-xs`}>
                    {typeConfig.shortLabel}
                </span>
            </td>

            {/* Marks (single line) */}
            <td className="text-dark text-sm fw-semibold text-nowrap">
                {question.marks !== null && question.marks !== undefined ? `${question.marks} pts` : '—'}
            </td>

            {/* Year */}
            <td className="text-secondary text-sm text-nowrap">
                {question.paper_year || '—'}
            </td>

            {/* Review Status */}
            <td className="text-nowrap">
                <span className={`badge ${statusConfig.badgeClass} d-inline-flex align-items-center gap-1`}>
                    <span
                        className="rounded-circle d-inline-block"
                        style={{ width: 6, height: 6, backgroundColor: statusConfig.dotColor }}
                    />
                    {statusConfig.label}
                </span>
            </td>

            {/* Predicted Difficulty */}
            <td className="text-nowrap">
                <DifficultyBadge
                    difficulty={question.predicted_difficulty}
                    confidence={question.difficulty_confidence}
                    modelVersion={question.difficulty_model_version}
                    showEmptyDash
                />
            </td>

            {/* Mapped Topics */}
            <td>
                <QuestionTopicChips
                    courseId={courseId}
                    questionId={question.id}
                    questionTopics={question.topics}
                    courseTopics={courseTopics}
                    onManageTopics={() => onManageTopics(question)}
                    maxVisible={2}
                />
            </td>

            {/* Actions */}
            <td className="text-end text-nowrap">
                <div className="pp-row-actions">
                    <QuestionReviewActions courseId={courseId} question={question} compact />

                    <span className="pp-action-divider" aria-hidden="true" />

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
            </td>
        </tr>
    );
}
