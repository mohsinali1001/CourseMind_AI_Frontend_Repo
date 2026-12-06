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
            <td className="font-monospace pp-qnum">
                {question.question_number || '—'}
            </td>

            {/* Prompt & Source citation */}
            <td>
                <div className="pp-prompt-stack">
                    <p
                        className="pp-prompt-text line-clamp-2"
                        onClick={() => onViewDetail(question)}
                        title={question.question_text}
                    >
                        {question.question_text}
                    </p>
                    <div className="pp-prompt-meta">
                        <span
                            className="badge badge-soft-neutral pp-source-pill text-truncate"
                            title={docTitle}
                        >
                            <i className="bi bi-file-earmark-pdf flex-shrink-0" aria-hidden="true" />
                            <span className="text-truncate">
                                {docTitle}
                                {question.page_number ? ` • p. ${question.page_number}` : ''}
                            </span>
                        </span>
                        <ConfidenceBadge confidence={question.extraction_confidence} />
                    </div>
                </div>
            </td>

            {/* Type */}
            <td className="text-nowrap">
                <span className={`badge ${typeConfig.badgeClass} pp-type-badge`}>
                    {typeConfig.shortLabel}
                </span>
            </td>

            {/* Marks (single line) */}
            <td className="pp-marks-cell">
                {question.marks !== null && question.marks !== undefined ? `${question.marks} pts` : '—'}
            </td>

            {/* Year */}
            <td className="pp-year-cell">
                {question.paper_year || '—'}
            </td>

            {/* Review Status */}
            <td className="text-nowrap">
                <span className={`badge ${statusConfig.badgeClass} pp-status-badge`}>
                    <span
                        className="rounded-circle d-inline-block flex-shrink-0"
                        style={{ width: 6, height: 6, backgroundColor: statusConfig.dotColor }}
                    />
                    <span>{statusConfig.label}</span>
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
