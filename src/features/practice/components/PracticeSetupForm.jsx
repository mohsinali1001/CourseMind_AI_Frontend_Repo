import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import TopicSelect from '@/components/shared/TopicSelect';
import Button from '@/components/ui/Button';
import { generateQuestionsFormSchema } from '../schemas';
import { DIFFICULTY, DIFFICULTY_LABELS } from '../constants';
import { COURSE_TAB, coursePath } from '@/constants/routes';

/**
 * PracticeSetupForm - Modal dialog to configure and generate new MCQs from a course document and topic.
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
}) {
    const hasTopics = topics.length > 0;
    const hasDocuments = readyDocuments.length > 0;
    const canGenerate = hasTopics && hasDocuments;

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
            number_of_questions: 5,
            difficulty: DIFFICULTY.MEDIUM,
        },
    });

    // Update topic_id if initialTopicId changes (e.g. from Stage 5 link)
    useEffect(() => {
        if (initialTopicId) {
            setValue('topic_id', initialTopicId);
        } else if (topics.length > 0 && !watch('topic_id')) {
            // Default to first leaf topic or first topic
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
        <Modal show={show} onHide={onHide} centered backdrop="static" dialogClassName="modal-md">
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
                            Generate Practice MCQs
                        </Modal.Title>
                        <p className="text-secondary text-2xs mb-0">
                            Synthesize multiple-choice exam questions from course materials
                        </p>
                    </div>
                </div>
            </Modal.Header>

            <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
                <Modal.Body className="p-4">
                    {/* Precondition: Missing Topics */}
                    {!hasTopics && (
                        <div className="alert alert-warning py-2.5 px-3 text-xs rounded-3 mb-3 d-flex align-items-start gap-2">
                            <i className="bi bi-exclamation-triangle-fill text-warning flex-shrink-0 mt-0.5" />
                            <div>
                                <strong>No syllabus topics found:</strong> MCQs must be linked to a syllabus topic.
                                <Link to={coursePath(courseId, COURSE_TAB.SYLLABUS)} className="ms-1 fw-bold text-dark">
                                    Create syllabus topics here →
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* Precondition: Missing Documents */}
                    {!hasDocuments && (
                        <div className="alert alert-warning py-2.5 px-3 text-xs rounded-3 mb-3 d-flex align-items-start gap-2">
                            <i className="bi bi-exclamation-triangle-fill text-warning flex-shrink-0 mt-0.5" />
                            <div>
                                <strong>No ready documents found:</strong> Questions are grounded in uploaded material.
                                <Link to={coursePath(courseId, COURSE_TAB.DOCUMENTS)} className="ms-1 fw-bold text-dark">
                                    Upload documents here →
                                </Link>
                            </div>
                        </div>
                    )}

                    {/* 1. Topic Selection */}
                    <div className="mb-3">
                        <label className="form-label text-xs fw-semibold text-dark mb-1">
                            Syllabus Topic <span className="text-danger">*</span>
                        </label>
                        <Controller
                            name="topic_id"
                            control={control}
                            render={({ field }) => (
                                <TopicSelect
                                    topics={topics}
                                    value={field.value}
                                    onChange={field.onChange}
                                    placeholder="Choose a topic..."
                                    allowEmpty={false}
                                    disabled={!hasTopics || isLoading}
                                />
                            )}
                        />
                        {errors.topic_id && (
                            <div className="text-danger text-2xs mt-1">
                                {errors.topic_id.message}
                            </div>
                        )}
                    </div>

                    {/* 2. Source Document Selection */}
                    <div className="mb-3">
                        <label className="form-label text-xs fw-semibold text-dark mb-1">
                            Source Document <span className="text-danger">*</span>
                        </label>
                        <Controller
                            name="document_id"
                            control={control}
                            render={({ field }) => (
                                <select
                                    className="form-select form-select-sm bg-light text-xs"
                                    value={field.value}
                                    onChange={field.onChange}
                                    disabled={!hasDocuments || isLoading}
                                    style={{ height: 38 }}
                                >
                                    <option value="" disabled>Choose a ready document...</option>
                                    {readyDocuments.map((doc) => (
                                        <option key={doc.id} value={doc.id}>
                                            {doc.title || 'Untitled Document'} ({doc.document_type || 'file'})
                                        </option>
                                    ))}
                                </select>
                            )}
                        />
                        {errors.document_id && (
                            <div className="text-danger text-2xs mt-1">
                                {errors.document_id.message}
                            </div>
                        )}
                    </div>

                    {/* 3. Number of Questions */}
                    <div className="mb-3">
                        <div className="d-flex align-items-center justify-content-between mb-1">
                            <label className="form-label text-xs fw-semibold text-dark mb-0">
                                Number of Questions
                            </label>
                            <span className="badge badge-soft-primary rounded-pill text-2xs fw-bold px-2 py-0.5">
                                {watch('number_of_questions')} questions
                            </span>
                        </div>
                        <Controller
                            name="number_of_questions"
                            control={control}
                            render={({ field }) => (
                                <div className="d-flex align-items-center gap-2">
                                    {[3, 5, 10, 15, 20].map((count) => (
                                        <button
                                            key={count}
                                            type="button"
                                            className={`btn btn-sm flex-fill text-xs py-1.5 rounded-2 border transition-all ${
                                                Number(field.value) === count
                                                    ? 'btn-primary border-primary'
                                                    : 'btn-light border-light-subtle text-secondary'
                                            }`}
                                            onClick={() => field.onChange(count)}
                                            disabled={isLoading}
                                        >
                                            {count}
                                        </button>
                                    ))}
                                </div>
                            )}
                        />
                        {errors.number_of_questions && (
                            <div className="text-danger text-2xs mt-1">
                                {errors.number_of_questions.message}
                            </div>
                        )}
                    </div>

                    {/* 4. Difficulty Selection */}
                    <div className="mb-2">
                        <label className="form-label text-xs fw-semibold text-dark mb-1">
                            Difficulty Level
                        </label>
                        <Controller
                            name="difficulty"
                            control={control}
                            render={({ field }) => (
                                <div className="d-flex align-items-center gap-2">
                                    {Object.entries(DIFFICULTY_LABELS).map(([key, label]) => (
                                        <button
                                            key={key}
                                            type="button"
                                            className={`btn btn-sm flex-fill text-xs py-1.5 rounded-2 border transition-all ${
                                                field.value === key
                                                    ? 'btn-primary border-primary'
                                                    : 'btn-light border-light-subtle text-secondary'
                                            }`}
                                            onClick={() => field.onChange(key)}
                                            disabled={isLoading}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        />
                    </div>
                </Modal.Body>

                <Modal.Footer className="border-top border-light-subtle px-4 py-3">
                    <Button
                        variant="white"
                        size="sm"
                        className="text-xs px-3 py-1.5 border"
                        onClick={onHide}
                        disabled={isLoading}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="gradient"
                        size="sm"
                        className="text-xs px-3.5 py-1.5 shadow-sm d-inline-flex align-items-center gap-2"
                        disabled={!canGenerate || isLoading}
                        isLoading={isLoading}
                    >
                        <i className="bi bi-sparkles" aria-hidden="true" />
                        <span>{isLoading ? 'Generating Questions...' : 'Generate Questions'}</span>
                    </Button>
                </Modal.Footer>
            </form>
        </Modal>
    );
}
