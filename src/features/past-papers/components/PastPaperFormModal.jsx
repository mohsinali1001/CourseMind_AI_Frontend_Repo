import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { questionFormSchema, sanitizeCreatePayload, sanitizeUpdatePayload } from '../schemas';
import { QUESTION_TYPES, REVIEW_STATUSES } from '../constants';
import { useCreatePastPaper, useUpdatePastPaper } from '../hooks/usePastPaperMutations';

/**
 * Modal for creating and editing past-paper questions.
 * Handles document selection (filtered to past_paper type),
 * academic year prefill, character counter, and strict schema validation.
 */
export default function PastPaperFormModal({
    show,
    onHide,
    courseId,
    question = null, // null for create mode
    pastPaperDocuments = [],
    coursePathDocuments,
    onSuccess,
}) {
    const isEditing = Boolean(question);

    const {
        register,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(questionFormSchema),
        defaultValues: {
            document_id: '',
            question_text: '',
            question_number: '',
            question_type: QUESTION_TYPES.UNKNOWN,
            marks: '',
            paper_year: '',
            page_number: '',
            review_status: REVIEW_STATUSES.PENDING,
        },
    });

    const createMutation = useCreatePastPaper(courseId);
    const updateMutation = useUpdatePastPaper(courseId);

    const isPending = createMutation.isPending || updateMutation.isPending || isSubmitting;

    // Reset form values on open
    useEffect(() => {
        if (show) {
            if (isEditing) {
                reset({
                    document_id: question.document_id || '',
                    question_text: question.question_text || '',
                    question_number: question.question_number || '',
                    question_type: question.question_type || QUESTION_TYPES.UNKNOWN,
                    marks: question.marks !== null && question.marks !== undefined ? String(question.marks) : '',
                    paper_year: question.paper_year ? String(question.paper_year) : '',
                    page_number: question.page_number ? String(question.page_number) : '',
                    review_status: question.review_status || REVIEW_STATUSES.PENDING,
                });
            } else {
                const defaultDocId = pastPaperDocuments[0]?.id || '';
                const defaultYear = pastPaperDocuments[0]?.academic_year || '';
                reset({
                    document_id: defaultDocId,
                    question_text: '',
                    question_number: '',
                    question_type: QUESTION_TYPES.UNKNOWN,
                    marks: '',
                    paper_year: defaultYear ? String(defaultYear) : '',
                    page_number: '',
                    review_status: REVIEW_STATUSES.PENDING,
                });
            }
        }
    }, [show, isEditing, question, pastPaperDocuments, reset]);

    const watchedDocumentId = watch('document_id');
    const watchedQuestionText = watch('question_text') || '';

    // When user changes the selected document in create mode, auto-prefill paper_year
    const handleDocumentChange = (docId) => {
        setValue('document_id', docId, { shouldValidate: true });
        if (!isEditing && docId) {
            const selectedDoc = pastPaperDocuments.find((d) => d.id === docId);
            if (selectedDoc?.academic_year) {
                setValue('paper_year', String(selectedDoc.academic_year));
            }
        }
    };

    const onSubmit = async (formData) => {
        try {
            if (isEditing) {
                const payload = sanitizeUpdatePayload(formData);
                await updateMutation.mutateAsync({ id: question.id, changes: payload });
            } else {
                const payload = sanitizeCreatePayload(formData);
                await createMutation.mutateAsync(payload);
            }
            onSuccess?.();
            onHide();
        } catch {
            // Hook displays toast error. Keep modal open.
        }
    };

    const hasNoDocuments = pastPaperDocuments.length === 0;

    return (
        <Modal
            show={show}
            onHide={isPending ? undefined : onHide}
            centered
            size="lg"
            backdrop={isPending ? 'static' : true}
            keyboard={!isPending}
            closeButton={!isPending}
            title={isEditing ? 'Edit Question' : 'Add Past-Paper Question'}
        >
            {hasNoDocuments && !isEditing ? (
                <div className="text-center py-4">
                    <div
                        className="badge-soft-warning rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                        style={{ width: 56, height: 56 }}
                    >
                        <i className="bi bi-file-earmark-x fs-3 text-warning" aria-hidden="true" />
                    </div>
                    <h3 className="h6 fw-bold text-dark mb-2">No Past-Paper Documents Available</h3>
                    <p className="text-secondary text-sm mx-auto mb-4" style={{ maxWidth: '28rem' }}>
                        Questions must be linked to a past-paper PDF document. Please upload an exam or test paper in the Documents section first.
                    </p>
                    <div className="d-flex justify-content-center gap-2">
                        <Button variant="white" size="sm" onClick={onHide}>
                            Cancel
                        </Button>
                        {coursePathDocuments && (
                            <Link to={coursePathDocuments} className="btn btn-gradient btn-sm px-3 py-2" onClick={onHide}>
                                <i className="bi bi-folder2-open me-1.5" />
                                Go to Documents
                            </Link>
                        )}
                    </div>
                </div>
            ) : (
                <Form onSubmit={handleSubmit(onSubmit)} noValidate>
                    {/* Document selector */}
                    <Form.Group className="mb-3" controlId="past-paper-doc">
                        <Form.Label className="label-sm">
                            Source Document <span className="text-danger">*</span>
                        </Form.Label>
                        {isEditing ? (
                            <Form.Control
                                type="text"
                                readOnly
                                disabled
                                value={
                                    pastPaperDocuments.find((d) => d.id === question.document_id)?.title ||
                                    pastPaperDocuments.find((d) => d.id === question.document_id)?.original_filename ||
                                    'Past-paper document'
                                }
                                className="bg-light"
                            />
                        ) : (
                            <Form.Select
                                value={watchedDocumentId}
                                onChange={(e) => handleDocumentChange(e.target.value)}
                                isInvalid={Boolean(errors.document_id)}
                            >
                                <option value="">Select a past-paper PDF document…</option>
                                {pastPaperDocuments.map((doc) => (
                                    <option key={doc.id} value={doc.id}>
                                        {doc.title || doc.original_filename || 'Untitled'}
                                        {doc.academic_year ? ` (Year: ${doc.academic_year})` : ''}
                                    </option>
                                ))}
                            </Form.Select>
                        )}
                        {errors.document_id && (
                            <Form.Control.Feedback type="invalid">
                                {errors.document_id.message}
                            </Form.Control.Feedback>
                        )}
                    </Form.Group>

                    {/* Question prompt text */}
                    <Form.Group className="mb-3" controlId="past-paper-text">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                            <Form.Label className="label-sm mb-0">
                                Question Text & Prompt <span className="text-danger">*</span>
                            </Form.Label>
                            <span className="text-xs text-muted">
                                {watchedQuestionText.length} / 5000
                            </span>
                        </div>
                        <Form.Control
                            as="textarea"
                            rows={4}
                            placeholder="Enter the exact question or prompt text from the examination paper…"
                            isInvalid={Boolean(errors.question_text)}
                            {...register('question_text')}
                        />
                        {errors.question_text && (
                            <Form.Control.Feedback type="invalid">
                                {errors.question_text.message}
                            </Form.Control.Feedback>
                        )}
                    </Form.Group>

                    {/* Two-column grid for metadata */}
                    <div className="row g-3 mb-3">
                        {/* Question number */}
                        <div className="col-12 col-md-6">
                            <Form.Group controlId="past-paper-number">
                                <Form.Label className="label-sm">
                                    Question Number (e.g. Q1, Q.2(a))
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="e.g. Q.1(a)"
                                    isInvalid={Boolean(errors.question_number)}
                                    {...register('question_number')}
                                />
                                {errors.question_number && (
                                    <Form.Control.Feedback type="invalid">
                                        {errors.question_number.message}
                                    </Form.Control.Feedback>
                                )}
                            </Form.Group>
                        </div>

                        {/* Question type */}
                        <div className="col-12 col-md-6">
                            <Form.Group controlId="past-paper-type">
                                <Form.Label className="label-sm">Question Type</Form.Label>
                                <Form.Select {...register('question_type')}>
                                    <option value={QUESTION_TYPES.UNKNOWN}>Unknown</option>
                                    <option value={QUESTION_TYPES.SHORT}>Short Answer</option>
                                    <option value={QUESTION_TYPES.LONG}>Long Answer</option>
                                    <option value={QUESTION_TYPES.MCQ}>MCQ</option>
                                    <option value={QUESTION_TYPES.NUMERICAL}>Numerical</option>
                                </Form.Select>
                            </Form.Group>
                        </div>

                        {/* Marks */}
                        <div className="col-12 col-md-4">
                            <Form.Group controlId="past-paper-marks">
                                <Form.Label className="label-sm">Marks / Points</Form.Label>
                                <Form.Control
                                    type="number"
                                    min="0"
                                    max="1000"
                                    step="any"
                                    placeholder="e.g. 10"
                                    isInvalid={Boolean(errors.marks)}
                                    {...register('marks')}
                                />
                                {errors.marks && (
                                    <Form.Control.Feedback type="invalid">
                                        {errors.marks.message}
                                    </Form.Control.Feedback>
                                )}
                            </Form.Group>
                        </div>

                        {/* Paper year */}
                        <div className="col-12 col-md-4">
                            <Form.Group controlId="past-paper-year">
                                <Form.Label className="label-sm">Paper Year</Form.Label>
                                <Form.Control
                                    type="number"
                                    min="1900"
                                    max="2200"
                                    placeholder="e.g. 2024"
                                    isInvalid={Boolean(errors.paper_year)}
                                    {...register('paper_year')}
                                />
                                {errors.paper_year && (
                                    <Form.Control.Feedback type="invalid">
                                        {errors.paper_year.message}
                                    </Form.Control.Feedback>
                                )}
                            </Form.Group>
                        </div>

                        {/* Page number */}
                        <div className="col-12 col-md-4">
                            <Form.Group controlId="past-paper-page">
                                <Form.Label className="label-sm">Page Number</Form.Label>
                                <Form.Control
                                    type="number"
                                    min="1"
                                    placeholder="e.g. 3"
                                    isInvalid={Boolean(errors.page_number)}
                                    {...register('page_number')}
                                />
                                {errors.page_number && (
                                    <Form.Control.Feedback type="invalid">
                                        {errors.page_number.message}
                                    </Form.Control.Feedback>
                                )}
                            </Form.Group>
                        </div>
                    </div>

                    {/* Review status (editable only in edit mode) */}
                    {isEditing && (
                        <Form.Group className="mb-4" controlId="past-paper-status">
                            <Form.Label className="label-sm">Review Status</Form.Label>
                            <Form.Select {...register('review_status')}>
                                <option value={REVIEW_STATUSES.PENDING}>Pending</option>
                                <option value={REVIEW_STATUSES.REVIEWED}>Reviewed</option>
                                <option value={REVIEW_STATUSES.REJECTED}>Rejected</option>
                            </Form.Select>
                        </Form.Group>
                    )}

                    {/* Actions */}
                    <div className="d-flex justify-content-end gap-2 pt-2 border-top">
                        <Button
                            variant="white"
                            size="sm"
                            onClick={onHide}
                            disabled={isPending}
                            className="px-3 py-2"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="gradient"
                            size="sm"
                            isLoading={isPending}
                            loadingText={isEditing ? 'Saving…' : 'Creating…'}
                            className="px-3.5 py-2"
                        >
                            {isEditing ? 'Save Changes' : 'Add Question'}
                        </Button>
                    </div>
                </Form>
            )}
        </Modal>
    );
}
