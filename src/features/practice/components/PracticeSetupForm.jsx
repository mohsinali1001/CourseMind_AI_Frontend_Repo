import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import TopicSelect from '@/components/shared/TopicSelect';
import { mlKeys } from '@/features/ml/hooks/mlKeys';
import { ReadinessBandBadge } from '@/features/ml/components/ReadinessBandBadge';
import { generateQuestionsFormSchema } from '../schemas';
import {
    DIFFICULTY,
    DIFFICULTY_LABELS,
    QUESTION_TYPES,
    QUESTION_TYPE_OPTIONS,
} from '../constants';
import { COURSE_TAB, coursePath } from '@/constants/routes';

function getCachedTopicReadiness(queryClient, courseId, topicId) {
    if (!courseId || !topicId) return null;

    const candidates = [];
    const mediumCached = queryClient.getQueryData(mlKeys.readiness(courseId, 'medium'));
    if (Array.isArray(mediumCached?.topics)) {
        candidates.push(mediumCached.topics);
    }

    const otherCached = queryClient.getQueriesData({
        queryKey: [...mlKeys.course(courseId), 'readiness'],
    });
    for (const [, entryData] of otherCached) {
        if (Array.isArray(entryData?.topics)) {
            candidates.push(entryData.topics);
        }
    }

    for (const topicList of candidates) {
        const found = topicList.find(
            (item) => String(item?.topic_id) === String(topicId) && item?.band,
        );
        if (found) return found;
    }

    return null;
}

/**
 * PracticeSetupForm - Modal dialog to configure and generate new practice questions
 * from a course document and topic across all 4 supported question formats:
 * MCQ, True / False, Short Answer, and Long Answer.
 */
export default function PracticeSetupForm({
    show,
    onHide,
    courseId,
    topics = [],
    readyDocuments = [],
    initialTopicId = '',
    onGenerate,
    isLoading = false,
    isQuotaExhausted = false,
}) {
    const queryClient = useQueryClient();
    const hasTopics = topics.length > 0;
    const hasDocuments = readyDocuments.length > 0;
    const canGenerate = hasTopics && hasDocuments && !isQuotaExhausted;

    const {
        control,
        handleSubmit,
        setValue,
        watch,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(generateQuestionsFormSchema),
        defaultValues: {
            topic_id: initialTopicId || '',
            document_id: readyDocuments[0]?.id || '',
            question_type: QUESTION_TYPES.MCQ,
            number_of_questions: 5,
            difficulty: DIFFICULTY.MEDIUM,
        },
    });

    const selectedQuestionType = watch('question_type');
    const selectedTopicId = watch('topic_id');
    const cachedTopicReadiness = getCachedTopicReadiness(queryClient, courseId, selectedTopicId);

    // Update topic_id if initialTopicId changes (e.g. from Stage 5 link)
    useEffect(() => {
        if (initialTopicId) {
            setValue('topic_id', initialTopicId);
        } else if (topics.length > 0 && !watch('topic_id')) {
            const firstLeaf = topics.find((t) => t.is_leaf);
            setValue('topic_id', firstLeaf?.topic_id || topics[0]?.topic_id || '');
        }
    }, [initialTopicId, topics, setValue, watch]);

    // Ensure document_id is set if readyDocuments change
    useEffect(() => {
        if (readyDocuments.length > 0 && !watch('document_id')) {
            setValue('document_id', readyDocuments[0].id);
        }
    }, [readyDocuments, setValue, watch]);

    const handleFormSubmit = async (values) => {
        try {
            const success = await onGenerate(values);
            if (success) {
                reset();
                onHide();
            }
        } catch {
            // Mutation handles error toast; keep dialog and values intact so timeout retries reuse the same idempotency key.
        }
    };

    const handleCloseModal = () => {
        if (!isLoading) {
            onHide();
        }
    };

    return (
        <Modal
            show={show}
            onHide={handleCloseModal}
            centered
            backdrop="static"
            keyboard={!isLoading}
            dialogClassName="modal-lg practice-setup-modal"
        >
            <Modal.Header closeButton={!isLoading} className="practice-setup-modal__header">
                <div className="d-flex align-items-center gap-3 min-w-0">
                    <div className="practice-setup-modal__icon" aria-hidden="true">
                        <i className="bi bi-magic" />
                    </div>
                    <div className="min-w-0">
                        <Modal.Title className="fs-6 fw-bold text-dark mb-0">
                            Generate Practice Questions
                        </Modal.Title>
                        <p className="text-secondary text-xs mb-0 mt-0.5">
                            Synthesize grounded exam questions from syllabus topics and course documents
                        </p>
                    </div>
                </div>
            </Modal.Header>

            <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
                <Modal.Body className="practice-setup-modal__body">
                    {/* Precondition: Daily AI Quota Exhausted */}
                    {isQuotaExhausted && (
                        <div className="alert alert-warning py-2.5 px-3 text-xs rounded-3 mb-0 d-flex align-items-start gap-2" role="status">
                            <i className="bi bi-lock-fill text-warning flex-shrink-0 mt-0.5" aria-hidden="true" />
                            <div>
                                <strong>Daily AI request limit reached:</strong> Generating new{' '}
                                {selectedQuestionType === QUESTION_TYPES.MCQ ? 'MCQ' : 'format'} questions is paused until daily reset.
                            </div>
                        </div>
                    )}

                    {/* Precondition: Missing Topics */}
                    {!hasTopics && (
                        <div className="alert alert-warning py-2.5 px-3 text-xs rounded-3 mb-0 d-flex align-items-start gap-2">
                            <i className="bi bi-exclamation-triangle-fill text-warning flex-shrink-0 mt-0.5" aria-hidden="true" />
                            <div>
                                <strong>No syllabus topics found:</strong> Practice questions must be linked to a syllabus topic.
                                <Link
                                    to={coursePath(courseId, COURSE_TAB.SYLLABUS)}
                                    className="fw-semibold ms-1 text-decoration-none alert-link"
                                >
                                    Build Syllabus Tree &rarr;
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* Precondition: Missing Documents */}
                    {!hasDocuments && (
                        <div className="alert alert-warning py-2.5 px-3 text-xs rounded-3 mb-0 d-flex align-items-start gap-2">
                            <i className="bi bi-exclamation-triangle-fill text-warning flex-shrink-0 mt-0.5" aria-hidden="true" />
                            <div>
                                <strong>No ready documents found:</strong> Question generation requires at least one processed PDF document.
                                <Link
                                    to={coursePath(courseId, COURSE_TAB.DOCUMENTS)}
                                    className="fw-semibold ms-1 text-decoration-none alert-link"
                                >
                                    Upload Documents &rarr;
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* 1. Syllabus Topic Selector */}
                    <div>
                        <label htmlFor="practice-topic-select" className="form-label text-xs fw-bold text-dark mb-1.5">
                            Syllabus Topic <span className="text-danger">*</span>
                        </label>
                        <Controller
                            name="topic_id"
                            control={control}
                            render={({ field }) => (
                                <TopicSelect
                                    id="practice-topic-select"
                                    topics={topics}
                                    value={field.value}
                                    onChange={field.onChange}
                                    placeholder="Select a syllabus topic…"
                                    disabled={!hasTopics || isLoading}
                                    aria-describedby={errors.topic_id ? 'topic-error' : undefined}
                                />
                            )}
                        />
                        {errors.topic_id && (
                            <div id="topic-error" className="text-danger text-2xs mt-1">
                                {errors.topic_id.message}
                            </div>
                        )}
                        {cachedTopicReadiness?.band ? (
                            <div className="practice-readiness-hint">
                                <span>Current readiness estimate:</span>
                                <ReadinessBandBadge band={cachedTopicReadiness.band} />
                            </div>
                        ) : null}
                    </div>

                    {/* 2. Source Document Selector */}
                    <div>
                        <label htmlFor="practice-doc-select" className="form-label text-xs fw-bold text-dark mb-1.5">
                            Source Document <span className="text-danger">*</span>
                        </label>
                        <Controller
                            name="document_id"
                            control={control}
                            render={({ field }) => (
                                <select
                                    id="practice-doc-select"
                                    className={`form-select practice-modal-control ${
                                        errors.document_id ? 'is-invalid' : ''
                                    }`}
                                    disabled={!hasDocuments || isLoading}
                                    {...field}
                                >
                                    {readyDocuments.length === 0 && (
                                        <option value="">No ready documents available</option>
                                    )}
                                    {readyDocuments.map((doc) => (
                                        <option key={doc.id} value={doc.id}>
                                            {doc.title || doc.original_filename || 'Untitled Document'}
                                        </option>
                                    ))}
                                </select>
                            )}
                        />
                        {errors.document_id && (
                            <div className="invalid-feedback text-2xs">{errors.document_id.message}</div>
                        )}
                    </div>

                    {/* 3. Question Format Selector (Stage F9) */}
                    <div>
                        <label className="form-label text-xs fw-bold text-dark mb-1.5 d-block">
                            Question Format <span className="text-danger">*</span>
                        </label>
                        <Controller
                            name="question_type"
                            control={control}
                            render={({ field }) => (
                                <div className="practice-format-grid">
                                    {QUESTION_TYPE_OPTIONS.map((option) => {
                                        const isChecked = field.value === option.value;
                                        return (
                                            <label
                                                key={option.value}
                                                className={`practice-format-card ${
                                                    isChecked ? 'is-selected' : ''
                                                } ${isLoading ? 'is-disabled' : ''}`.trim()}
                                            >
                                                <input
                                                    type="radio"
                                                    className="form-check-input practice-format-card__radio"
                                                    name="question_type"
                                                    value={option.value}
                                                    checked={isChecked}
                                                    onChange={() => field.onChange(option.value)}
                                                    disabled={isLoading}
                                                />
                                                <span className="practice-format-card__body">
                                                    <span className="practice-format-card__title">
                                                        <i
                                                            className={`bi ${option.icon} practice-format-card__icon`}
                                                            aria-hidden="true"
                                                        />
                                                        <span>{option.label}</span>
                                                    </span>
                                                    <p className="practice-format-card__desc">
                                                        {option.description}
                                                    </p>
                                                </span>
                                            </label>
                                        );
                                    })}
                                </div>
                            )}
                        />
                        {errors.question_type && (
                            <div className="text-danger text-2xs mt-1">{errors.question_type.message}</div>
                        )}
                    </div>

                    {/* 4. Number of Questions & Difficulty */}
                    <div className="row g-3">
                        <div className="col-12 col-sm-6">
                            <label htmlFor="practice-count-input" className="form-label text-xs fw-bold text-dark mb-1.5">
                                Number of Questions (1–20)
                            </label>
                            <Controller
                                name="number_of_questions"
                                control={control}
                                render={({ field }) => (
                                    <input
                                        id="practice-count-input"
                                        type="number"
                                        min={1}
                                        max={20}
                                        className={`form-control practice-modal-control ${
                                            errors.number_of_questions ? 'is-invalid' : ''
                                        }`}
                                        disabled={isLoading}
                                        {...field}
                                    />
                                )}
                            />
                            {errors.number_of_questions && (
                                <div className="invalid-feedback text-2xs">
                                    {errors.number_of_questions.message}
                                </div>
                            )}
                        </div>

                        <div className="col-12 col-sm-6">
                            <label htmlFor="practice-diff-select" className="form-label text-xs fw-bold text-dark mb-1.5">
                                Difficulty Level
                            </label>
                            <Controller
                                name="difficulty"
                                control={control}
                                render={({ field }) => (
                                    <select
                                        id="practice-diff-select"
                                        className="form-select practice-modal-control"
                                        disabled={isLoading}
                                        {...field}
                                    >
                                        <option value={DIFFICULTY.EASY}>{DIFFICULTY_LABELS[DIFFICULTY.EASY]}</option>
                                        <option value={DIFFICULTY.MEDIUM}>{DIFFICULTY_LABELS[DIFFICULTY.MEDIUM]}</option>
                                        <option value={DIFFICULTY.HARD}>{DIFFICULTY_LABELS[DIFFICULTY.HARD]}</option>
                                    </select>
                                )}
                            />
                        </div>
                    </div>

                    {/* AI Service Context Note */}
                    <div className="practice-modal-hint-box">
                        <i className="bi bi-info-circle text-primary flex-shrink-0" aria-hidden="true" />
                        <span>
                            {selectedQuestionType === QUESTION_TYPES.SHORT_ANSWER || selectedQuestionType === QUESTION_TYPES.LONG_ANSWER
                                ? 'Written questions generate concise model answers and scoring rubrics for guided self-assessment.'
                                : 'Objective questions generate option distractors and detailed step-by-step verified explanations.'}
                        </span>
                    </div>
                </Modal.Body>

                <Modal.Footer className="practice-setup-modal__footer">
                    <button
                        type="button"
                        className="practice-modal-btn practice-modal-btn--secondary"
                        onClick={onHide}
                        disabled={isLoading}
                    >
                        Cancel
                    </button>
                    <span
                        className="d-inline-block"
                        title={isQuotaExhausted ? 'Daily AI request limit reached' : undefined}
                    >
                        <button
                            type="submit"
                            className="practice-modal-btn practice-modal-btn--primary"
                            disabled={!canGenerate || isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm"
                                        role="status"
                                        aria-hidden="true"
                                    />
                                    <span>Generating…</span>
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-stars" aria-hidden="true" />
                                    <span>Generate Questions</span>
                                </>
                            )}
                        </button>
                    </span>
                </Modal.Footer>
            </form>
        </Modal>
    );
}
