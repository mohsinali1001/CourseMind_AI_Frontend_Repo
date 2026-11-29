import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { QUESTION_TYPE_CONFIG, REVIEW_STATUS_CONFIG } from '../constants';
import QuestionTopicChips from './QuestionTopicChips';
import QuestionReviewActions from './QuestionReviewActions';
import ConfidenceBadge from '@/components/shared/ConfidenceBadge';
import DifficultyBadge from '@/features/ml/components/DifficultyBadge';

/**
 * Full details modal for a single past-paper question with AI extraction review controls.
 */
export default function PastPaperDetailModal({
    show,
    onHide,
    courseId,
    question,
    documents = [],
    courseTopics = [],
    onEdit,
    onDelete,
    onManageTopics,
}) {
    if (!question) return null;

    const doc = documents.find((d) => d.id === question.document_id);
    const typeConfig = QUESTION_TYPE_CONFIG[question.question_type] || QUESTION_TYPE_CONFIG.unknown;
    const statusConfig = REVIEW_STATUS_CONFIG[question.review_status] || REVIEW_STATUS_CONFIG.pending;

    return (
        <Modal
            show={show}
            onHide={onHide}
            centered
            size="lg"
            title={`Question Details • ${question.question_number || 'Unnamed'}`}
        >
            {/* Header info */}
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 pb-3 mb-3 border-bottom">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className="h5 fw-bold text-dark mb-0">
                        {question.question_number || 'Question'}
                    </span>
                    <span className={`badge ${typeConfig.badgeClass}`}>
                        {typeConfig.label}
                    </span>
                    <span className={`badge ${statusConfig.badgeClass} d-inline-flex align-items-center gap-1`}>
                        <i className={`bi ${statusConfig.icon}`} style={{ fontSize: '0.75rem' }} />
                        {statusConfig.label}
                    </span>
                    <ConfidenceBadge confidence={question.extraction_confidence} />
                    <DifficultyBadge
                        difficulty={question.predicted_difficulty}
                        confidence={question.difficulty_confidence}
                        modelVersion={question.difficulty_model_version}
                    />
                    {question.difficulty_model_version != null && (
                        <span className="small text-secondary ml-tabular">
                            Difficulty model v{question.difficulty_model_version}
                        </span>
                    )}
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">
                    <QuestionReviewActions courseId={courseId} question={question} />
                    <Button
                        variant="white"
                        size="sm"
                        onClick={() => {
                            onHide();
                            onEdit(question);
                        }}
                    >
                        <i className="bi bi-pencil me-1" />
                        Edit
                    </Button>
                    <Button
                        variant="white"
                        size="sm"
                        className="text-danger"
                        onClick={() => {
                            onHide();
                            onDelete(question);
                        }}
                    >
                        <i className="bi bi-trash3 me-1" />
                        Delete
                    </Button>
                </div>
            </div>

            {/* Question prompt text */}
            <div className="mb-4">
                <div className="label-sm text-muted mb-1">Question Prompt</div>
                <div
                    className="p-3.5 rounded-4 bg-light text-dark border text-sm"
                    style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}
                >
                    {question.question_text}
                </div>
            </div>

            {/* Metadata grid */}
            <div className="row g-3 mb-4">
                <div className="col-6 col-md-3">
                    <span className="label-sm text-muted d-block">Source Document</span>
                    <span className="fw-semibold text-dark text-sm text-truncate d-block" title={doc?.title || doc?.original_filename}>
                        {doc?.title || doc?.original_filename || 'Unknown Document'}
                    </span>
                </div>

                <div className="col-6 col-md-3">
                    <span className="label-sm text-muted d-block">Marks / Points</span>
                    <span className="fw-semibold text-dark text-sm">
                        {question.marks !== null && question.marks !== undefined ? `${question.marks} pts` : '—'}
                    </span>
                </div>

                <div className="col-6 col-md-3">
                    <span className="label-sm text-muted d-block">Exam Paper Year</span>
                    <span className="fw-semibold text-dark text-sm">
                        {question.paper_year || '—'}
                    </span>
                </div>

                <div className="col-6 col-md-3">
                    <span className="label-sm text-muted d-block">Page Number</span>
                    <span className="fw-semibold text-dark text-sm">
                        {question.page_number ? `Page ${question.page_number}` : '—'}
                    </span>
                </div>
            </div>

            {/* Mapped topics */}
            <div className="mb-4">
                <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="label-sm text-muted">Mapped Syllabus Topics</span>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm text-xs py-0.5 px-2"
                        onClick={() => {
                            onHide();
                            onManageTopics(question);
                        }}
                    >
                        <i className="bi bi-pencil-square me-1" />
                        Manage Mappings
                    </button>
                </div>
                <QuestionTopicChips
                    courseId={courseId}
                    questionId={question.id}
                    questionTopics={question.topics}
                    courseTopics={courseTopics}
                    onManageTopics={() => {
                        onHide();
                        onManageTopics(question);
                    }}
                    maxVisible={10}
                />
            </div>

            <div className="d-flex justify-content-end pt-2 border-top">
                <Button variant="white" size="sm" onClick={onHide} className="px-3">
                    Close
                </Button>
            </div>
        </Modal>
    );
}
