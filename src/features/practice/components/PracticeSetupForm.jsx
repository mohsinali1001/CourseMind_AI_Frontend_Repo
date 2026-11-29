import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import TopicSelect from '@/components/shared/TopicSelect';
import Button from '@/components/ui/Button';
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
        const success = await onGenerate(values);
        if (success) {
            reset();
            onHide();
        }
    };

    return (
        <Modal show={show} onHide={onHide} centered backdrop="static" dialogClassName="modal-lg">
            <Modal.Header closeButton className="border-bottom border-light-subtle px-4 py-3">
                <div className="d-flex align-items-center gap-2.5">
                    <div
                        className="d-flex align-items-center justify-content-center rounded-3 bg-primary bg-opacity-10 text-primary flex-shrink-0"
                        style={{ width: 36, height: 36 }}
                    >
                        <i className="bi bi-magic fs-5" aria-hidden="true" />
                    </div>
                    <div>
                        <Modal.Title className="fs-6 fw-bold text-dark mb-0">
                            Generate Practice Questions
                        </Modal.Title>
                        <p className="text-secondary text-2xs mb-0">
                            Synthesize grounded exam questions from syllabus topics and course documents
                        </p>
                    </div>
                </div>
            </Modal.Header>

            <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
                <Modal.Body className="p-4">
                    {/* Precondition: Daily AI Quota Exhausted */}
                    {isQuotaExhausted && (
                        <div className="alert alert-warning py-2.5 px-3 text-xs rounded-3 mb-3 d-flex align-items-start gap-2" role="status">
                            <i className="bi bi-lock-fill text-warning flex-shrink-0 mt-0.5" aria-hidden="true" />
                            <div>
                                <strong>Daily AI request limit reached:</strong> Generating new{' '}
                                {selectedQuestionType === QUESTION_TYPES.MCQ ? 'MCQ' : 'format'} questions is paused until daily reset.
                            </div>
                        </div>
                    )}

                    {/* Precondition: Missing Topics */}
                    {!hasTopics && (
                        <div className="alert alert-warning py-2.5 px-3 text-xs rounded-3 mb-3 d-flex align-items-start gap-2">
                            <i className="bi bi-exclamation-triangle-fill text-warning flex-shrink-0 mt-0.5" />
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
                        <div className="alert alert-warning py-2.5 px-3 text-xs rounded-3 mb-3 d-flex align-items-start gap-2">
                            <i className="bi bi-exclamation-triangle-fill text-warning flex-shrink-0 mt-0.5" />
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
                    <div className="mb-3">
                        <label htmlFor="practice-topic-select" className="form-label text-xs fw-bold text-dark mb-1">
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
                            <div className="d-flex align-items-center gap-2 mt-1.5 text-2xs text-secondary">
                                <span>Current readiness estimate:</span>
                                <ReadinessBandBadge band={cachedTopicReadiness.band} />
                            </div>
                        ) : null}
                    </div>

                    {/* 2. Source Document Selector */}
                    <div className="mb-3">
                        <label htmlFor="practice-doc-select" className="form-label text-xs fw-bold text-dark mb-1">
                            Source Document <span className="text-danger">*</span>
                        </label>
                        <Controller
                            name="document_id"
                            control={control}
                            render={({ field }) => (
                                <select
                                    id="practice-doc-select"
                                    className={`form-select form-select-sm text-xs rounded-3 ${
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
                    <div className="mb-3">
                        <label className="form-label text-xs fw-bold text-dark mb-1 d-block">
                            Question Format <span className="text-danger">*</span>
                        </label>
                        <Controller
                            name="question_type"
                            control={control}
                            render={({ field }) => (
                                <div className="row g-2">
                                    {QUESTION_TYPE_OPTIONS.map((option) => {
                                        const isChecked = field.value === option.value;
                                        return (
                                            <div key={option.value} className="col-12 col-sm-6">
                                                <label
                                                    className={`card h-100 p-2.5 rounded-3 border cursor-pointer transition-all ${
                                                        isChecked
                                                            ? 'border-primary bg-primary bg-opacity-10 shadow-2xs'
                                                            : 'border-light-subtle bg-white hover-bg-subtle'
                                                    }`}
                                                >
                                                    <div className="d-flex align-items-start gap-2">
                                                        <input
                                                            type="radio"
                                                            className="form-check-input flex-shrink-0 mt-0.5"
                                                            name="question_type"
                                                            value={option.value}
                                                            checked={isChecked}
                                                            onChange={() => field.onChange(option.value)}
                                                            disabled={isLoading}
                                                        />
                                                        <div className="min-w-0">
                                                            <div className="d-flex align-items-center gap-1.5 mb-0.5">
                                                                <i className={`bi ${option.icon} text-primary text-xs`} aria-hidden="true" />
                                                                <span className="text-xs fw-bold text-dark">
                                                                    {option.label}
                                                                </span>
                                                            </div>
                                                            <p className="text-2xs text-secondary mb-0 lh-sm">
                                                                {option.description}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </label>
                                            </div>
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
                            <label htmlFor="practice-count-input" className="form-label text-xs fw-bold text-dark mb-1">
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
                                        className={`form-control form-control-sm text-xs rounded-3 ${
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
                            <label htmlFor="practice-diff-select" className="form-label text-xs fw-bold text-dark mb-1">
                                Difficulty Level
                            </label>
                            <Controller
                                name="difficulty"
                                control={control}
                                render={({ field }) => (
                                    <select
                                        id="practice-diff-select"
                                        className="form-select form-select-sm text-xs rounded-3"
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
                    <div className="mt-3 p-2.5 rounded-3 bg-light border border-light-subtle d-flex align-items-center gap-2 text-2xs text-secondary">
                        <i className="bi bi-info-circle text-primary flex-shrink-0" aria-hidden="true" />
                        <span>
                            {selectedQuestionType === QUESTION_TYPES.SHORT_ANSWER || selectedQuestionType === QUESTION_TYPES.LONG_ANSWER
                                ? 'Written questions generate concise model answers and scoring rubrics for guided self-assessment.'
                                : 'Objective questions generate option distractors and detailed step-by-step verified explanations.'}
                        </span>
                    </div>
                </Modal.Body>

                <Modal.Footer className="border-top border-light-subtle px-4 py-3 d-flex align-items-center justify-content-between">
                    <Button
                        type="button"
                        variant="white"
                        size="sm"
                        className="text-xs px-3 border shadow-2xs"
                        onClick={onHide}
                        disabled={isLoading}
                    >
                        Cancel
                    </Button>
                    <span
                        className="d-inline-block"
                        title={isQuotaExhausted ? 'Daily AI request limit reached' : undefined}
                    >
                        <Button
                            type="submit"
                            variant="primary"
                            size="sm"
                            className="text-xs px-3.5 shadow-2xs d-inline-flex align-items-center gap-1.5"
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
                        </Button>
                    </span>
                </Modal.Footer>
            </form>
        </Modal>
    );
}
