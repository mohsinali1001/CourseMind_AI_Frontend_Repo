import { QUESTION_TYPE_CONFIG, REVIEW_STATUS_CONFIG } from '../constants';
import QuestionTopicChips from './QuestionTopicChips';
import QuestionReviewActions from './QuestionReviewActions';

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
        <tr className="align-middle hover-row">
            {/* Q# */}
            <td className="py-3 px-3 align-top font-monospace fw-bold text-primary text-sm" style={{ width: 80 }}>
                {question.question_number || '—'}
            </td>

            {/* Prompt & Source citation */}
            <td className="py-3 px-3 align-top" style={{ minWidth: 280 }}>
                <div className="d-flex flex-column gap-1">
                    <p
                        className="mb-0 text-dark text-sm fw-medium line-clamp-2"
                        style={{ cursor: 'pointer', lineHeight: 1.45 }}
                        onClick={() => onViewDetail(question)}
                        title={question.question_text}
                    >
                        {question.question_text}
                    </p>
                    <div className="d-flex align-items-center gap-2 flex-wrap text-xs text-muted">
                        <span className="badge badge-soft-neutral text-truncate" style={{ maxWidth: 220 }} title={docTitle}>
                            <i className="bi bi-file-earmark-pdf me-1" />
                            {docTitle}
                            {question.page_number ? ` • p. ${question.page_number}` : ''}
                        </span>
                        {question.extraction_confidence != null && (
                            <span className="text-muted text-2xs">
                                Confidence: {Math.round(question.extraction_confidence * 100)}%
                            </span>
                        )}
                    </div>
                </div>
            </td>

            {/* Type */}
            <td className="py-3 px-3 align-top" style={{ width: 100 }}>
                <span className={`badge ${typeConfig.badgeClass} text-xs`}>
                    {typeConfig.shortLabel}
                </span>
            </td>

            {/* Marks */}
            <td className="py-3 px-3 align-top text-dark text-sm fw-semibold" style={{ width: 80 }}>
                {question.marks !== null && question.marks !== undefined ? `${question.marks} pts` : '—'}
            </td>

            {/* Year */}
            <td className="py-3 px-3 align-top text-secondary text-sm" style={{ width: 70 }}>
                {question.paper_year || '—'}
            </td>

            {/* Review Status */}
            <td className="py-3 px-3 align-top" style={{ width: 120 }}>
                <span className={`badge ${statusConfig.badgeClass} d-inline-flex align-items-center gap-1`}>
                    <span
                        className="rounded-circle d-inline-block"
                        style={{ width: 6, height: 6, backgroundColor: statusConfig.dotColor }}
                    />
                    {statusConfig.label}
                </span>
            </td>

            {/* Mapped Topics */}
            <td className="py-3 px-3 align-top" style={{ minWidth: 200 }}>
                <QuestionTopicChips
                    questionTopics={question.topics}
                    courseTopics={courseTopics}
                    onManageTopics={() => onManageTopics(question)}
                    maxVisible={2}
                />
            </td>

            {/* Actions */}
            <td className="py-3 px-3 align-top text-end" style={{ width: 140 }}>
                <div className="d-inline-flex align-items-center gap-1">
                    <QuestionReviewActions courseId={courseId} question={question} />

                    <button
                        type="button"
                        className="btn btn-ghost btn-sm p-1 text-muted"
                        onClick={() => onViewDetail(question)}
                        title="View details"
                        aria-label="View question details"
                    >
                        <i className="bi bi-arrows-angle-expand text-muted" style={{ fontSize: '0.8125rem' }} />
                    </button>

                    <button
                        type="button"
                        className="btn btn-ghost btn-sm p-1 text-muted"
                        onClick={() => onEdit(question)}
                        title="Edit question"
                        aria-label="Edit question"
                    >
                        <i className="bi bi-pencil" style={{ fontSize: '0.8125rem' }} />
                    </button>

                    <button
                        type="button"
                        className="btn btn-ghost btn-sm p-1 text-danger"
                        onClick={() => onDelete(question)}
                        title="Delete question"
                        aria-label="Delete question"
                    >
                        <i className="bi bi-trash3" style={{ fontSize: '0.8125rem' }} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
