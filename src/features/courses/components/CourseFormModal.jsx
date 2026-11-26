import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from 'react-bootstrap';
import { courseFormSchema, sanitizeCoursePayload } from '../schemas';
import { getFieldErrors, getErrorMessage } from '@/utils/getErrorMessage';
import { getDaysUntil, toDateOnly } from '@/utils/examDate';

/**
 * CourseFormModal - Handles both Course Creation and Editing with Zod validation,
 * live study capacity preview, character counting, and server-side error mapping.
 */
export default function CourseFormModal({
    show,
    onHide,
    course = null, // null for create mode, course object for edit mode
    onSubmit,
    isLoading = false,
}) {
    const isEditMode = Boolean(course?.id);

    const {
        register,
        handleSubmit,
        reset,
        setError,
        setValue,
        control,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(courseFormSchema),
        defaultValues: {
            title: '',
            course_code: '',
            semester: '',
            description: '',
            exam_date: '',
            hours_per_day: 2,
        },
    });

    const examDateValue = useWatch({ control, name: 'exam_date' }) || '';
    const descriptionValue = useWatch({ control, name: 'description' }) || '';
    const titleValue = useWatch({ control, name: 'title' }) || '';
    const hoursPerDayValue = useWatch({ control, name: 'hours_per_day' });

    // Synchronize form values whenever modal opens or active course changes
    useEffect(() => {
        if (show) {
            if (course) {
                reset({
                    title: course.title || '',
                    course_code: course.course_code || '',
                    semester: course.semester || '',
                    description: course.description || '',
                    exam_date: toDateOnly(course.exam_date) || '',
                    hours_per_day: course.hours_per_day != null ? Number(course.hours_per_day) : 2,
                });
            } else {
                reset({
                    title: '',
                    course_code: '',
                    semester: '',
                    description: '',
                    exam_date: '',
                    hours_per_day: 2,
                });
            }
        }
    }, [show, course, reset]);

    const handleFormSubmit = async (values) => {
        const payload = sanitizeCoursePayload(values, {
            isEdit: isEditMode,
            originalCourse: course,
        });

        try {
            await onSubmit(payload);
            reset();
            onHide();
        } catch (error) {
            const fieldErrors = getFieldErrors(error);
            if (Object.keys(fieldErrors).length > 0) {
                Object.entries(fieldErrors).forEach(([field, msg]) => {
                    setError(field, { type: 'server', message: msg });
                });
            } else {
                const message = getErrorMessage(error, 'Submission failed. Please check your input.');
                setError('root', { type: 'server', message });
            }
        }
    };

    const processing = isLoading || isSubmitting;
    const daysLeft = getDaysUntil(examDateValue);
    const numericHours = Number(hoursPerDayValue);
    const hasCapacityPreview =
        daysLeft !== null &&
        daysLeft > 0 &&
        Number.isFinite(numericHours) &&
        numericHours >= 0.5 &&
        numericHours <= 12;
    const totalCapacityHours = hasCapacityPreview
        ? Math.round(daysLeft * numericHours * 10) / 10
        : null;

    return (
        <Modal
            show={show}
            onHide={processing ? undefined : onHide}
            centered
            scrollable
            backdrop={processing ? 'static' : true}
            keyboard={!processing}
            dialogClassName="course-form-modal-dialog"
            contentClassName="course-form-modal-content"
        >
            {/* Pinned Header */}
            <div className="course-form-modal__header">
                <div className="min-w-0">
                    <h2 className="course-form-modal__title">
                        {isEditMode ? 'Edit Course' : 'Create New Course'}
                    </h2>
                    <p className="course-form-modal__subtitle">
                        {isEditMode
                            ? 'Update course details, exam date, and daily study pacing.'
                            : 'Set up a new course workspace with exam countdown and study pacing.'}
                    </p>
                </div>
                {!processing && (
                    <button
                        type="button"
                        className="course-form-modal__close"
                        onClick={onHide}
                        aria-label="Close modal"
                    >
                        <i className="bi bi-x-lg" aria-hidden="true" />
                    </button>
                )}
            </div>

            {/* Scrollable Body */}
            <Modal.Body className="course-form-modal__body">
                <form id="course-form-modal-form" onSubmit={handleSubmit(handleFormSubmit)} noValidate>
                    {errors.root && (
                        <div className="alert alert-danger d-flex align-items-center gap-2 mb-3 py-2 text-sm" role="alert">
                            <i className="bi bi-exclamation-octagon-fill" aria-hidden="true" />
                            <span>{errors.root.message}</span>
                        </div>
                    )}

                    <div className="course-form-modal__sections">
                        {/* SECTION 1: COURSE DETAILS */}
                        <section>
                            <div className="course-form-modal__section-label">Course Details</div>

                            {/* Course Title */}
                            <div>
                                <div className="course-form-modal__label-row">
                                    <label htmlFor="course-title" className="course-form-modal__field-label mb-0">
                                        Course Title <span className="text-danger">*</span>
                                    </label>
                                    <span className="course-form-modal__counter">
                                        {titleValue.length}/200
                                    </span>
                                </div>
                                <div className="course-form-modal__input-wrap">
                                    <i className="bi bi-journal-text course-form-modal__input-icon" aria-hidden="true" />
                                    <input
                                        id="course-title"
                                        type="text"
                                        className={`form-control course-form-modal__input ${
                                            errors.title ? 'is-invalid' : ''
                                        }`}
                                        placeholder="e.g. Distributed Systems & Cloud Computing"
                                        disabled={processing}
                                        {...register('title')}
                                    />
                                </div>
                                {errors.title && (
                                    <div className="invalid-feedback d-block text-2xs mt-1">
                                        {errors.title.message}
                                    </div>
                                )}
                            </div>

                            {/* 2-Column Metadata Row */}
                            <div className="course-form-modal__grid-2 mt-3">
                                <div>
                                    <label htmlFor="course-code" className="course-form-modal__field-label">
                                        Course Code
                                    </label>
                                    <div className="course-form-modal__input-wrap">
                                        <i className="bi bi-upc-scan course-form-modal__input-icon" aria-hidden="true" />
                                        <input
                                            id="course-code"
                                            type="text"
                                            className={`form-control course-form-modal__input ${
                                                errors.course_code ? 'is-invalid' : ''
                                            }`}
                                            placeholder="e.g. CS-401"
                                            disabled={processing}
                                            {...register('course_code')}
                                        />
                                    </div>
                                    {errors.course_code ? (
                                        <div className="invalid-feedback d-block text-2xs mt-1">
                                            {errors.course_code.message}
                                        </div>
                                    ) : (
                                        <div className="form-text text-muted text-2xs mt-1">
                                            Optional academic course identifier
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="course-semester" className="course-form-modal__field-label">
                                        Semester / Term
                                    </label>
                                    <div className="course-form-modal__input-wrap">
                                        <i className="bi bi-calendar-range course-form-modal__input-icon" aria-hidden="true" />
                                        <input
                                            id="course-semester"
                                            type="text"
                                            className={`form-control course-form-modal__input ${
                                                errors.semester ? 'is-invalid' : ''
                                            }`}
                                            placeholder="e.g. Fall 2026 or Term 1"
                                            disabled={processing}
                                            {...register('semester')}
                                        />
                                    </div>
                                    {errors.semester ? (
                                        <div className="invalid-feedback d-block text-2xs mt-1">
                                            {errors.semester.message}
                                        </div>
                                    ) : (
                                        <div className="form-text text-muted text-2xs mt-1">
                                            Optional academic term or year
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* SECTION 2: EXAM SCHEDULE & STUDY PACING */}
                        <section>
                            <div className="course-form-modal__section-label">
                                Exam Schedule &amp; Study Pacing
                            </div>

                            <div className="course-form-modal__grid-2">
                                {/* Exam Date */}
                                <div>
                                    <label htmlFor="course-exam-date" className="course-form-modal__field-label">
                                        Exam Date
                                    </label>
                                    <div className="course-form-modal__input-wrap">
                                        <i className="bi bi-calendar-event course-form-modal__input-icon" aria-hidden="true" />
                                        <input
                                            id="course-exam-date"
                                            type="date"
                                            className={`form-control course-form-modal__input ${
                                                errors.exam_date ? 'is-invalid' : ''
                                            }`}
                                            disabled={processing}
                                            {...register('exam_date')}
                                        />
                                    </div>
                                    {errors.exam_date ? (
                                        <div className="invalid-feedback d-block text-2xs mt-1">
                                            {errors.exam_date.message}
                                        </div>
                                    ) : (
                                        <div className="form-text text-muted text-2xs mt-1">
                                            Needed to calculate your day-by-day study plan.
                                        </div>
                                    )}
                                    {examDateValue && (
                                        <button
                                            type="button"
                                            className="course-form-modal__remove-date"
                                            onClick={() =>
                                                setValue('exam_date', '', {
                                                    shouldDirty: true,
                                                    shouldValidate: true,
                                                })
                                            }
                                            disabled={processing}
                                        >
                                            <i className="bi bi-x-circle" aria-hidden="true" />
                                            <span>Remove exam date</span>
                                        </button>
                                    )}
                                </div>

                                {/* Daily Study Time */}
                                <div>
                                    <label htmlFor="course-hours-per-day" className="course-form-modal__field-label">
                                        Daily Study Time (Hours)
                                    </label>
                                    <div className="course-form-modal__input-wrap">
                                        <i className="bi bi-clock-history course-form-modal__input-icon" aria-hidden="true" />
                                        <input
                                            id="course-hours-per-day"
                                            type="number"
                                            step="0.5"
                                            min="0.5"
                                            max="12"
                                            placeholder="2"
                                            className={`form-control course-form-modal__input ${
                                                errors.hours_per_day ? 'is-invalid' : ''
                                            }`}
                                            disabled={processing}
                                            {...register('hours_per_day')}
                                        />
                                    </div>
                                    {errors.hours_per_day ? (
                                        <div className="invalid-feedback d-block text-2xs mt-1">
                                            {errors.hours_per_day.message}
                                        </div>
                                    ) : (
                                        <div className="form-text text-muted text-2xs mt-1">
                                            Used by your study plan (0.5–12 hrs/day).
                                        </div>
                                    )}

                                    <div className="course-form-modal__presets">
                                        <span className="course-form-modal__presets-label">Presets:</span>
                                        {[1, 2, 3, 4].map((preset) => {
                                            const isCurrent = Number(hoursPerDayValue) === preset;
                                            return (
                                                <button
                                                    key={preset}
                                                    type="button"
                                                    className={`course-form-modal__preset-btn ${
                                                        isCurrent ? 'is-active' : ''
                                                    }`}
                                                    onClick={() =>
                                                        setValue('hours_per_day', preset, {
                                                            shouldDirty: true,
                                                            shouldValidate: true,
                                                        })
                                                    }
                                                    disabled={processing}
                                                >
                                                    {preset}h{preset === 2 ? ' (Default)' : ''}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Study Pacing Callout */}
                            <div className="course-form-modal__callout">
                                <i className="bi bi-lightbulb course-form-modal__callout-icon" aria-hidden="true" />
                                <span className="course-form-modal__callout-text">
                                    {hasCapacityPreview ? (
                                        <>
                                            With <strong>{daysLeft} {daysLeft === 1 ? 'day' : 'days'}</strong> remaining at{' '}
                                            <strong>{numericHours} hrs/day</strong>, your study plan has{' '}
                                            <strong>~{totalCapacityHours} hrs</strong> of total revision capacity.
                                        </>
                                    ) : (
                                        <>
                                            CourseMind uses your <strong>exam date</strong> and{' '}
                                            <strong>daily study time</strong> to pace your syllabus revision and build an adaptive day-by-day study plan.
                                        </>
                                    )}
                                </span>
                            </div>

                            {/* Description */}
                            <div className="mt-3">
                                <div className="course-form-modal__label-row">
                                    <label htmlFor="course-description" className="course-form-modal__field-label mb-0">
                                        Description
                                    </label>
                                    <span className="course-form-modal__counter">
                                        {descriptionValue.length}/2000
                                    </span>
                                </div>
                                <textarea
                                    id="course-description"
                                    rows={3}
                                    className={`form-control course-form-modal__textarea ${
                                        errors.description ? 'is-invalid' : ''
                                    }`}
                                    placeholder="Describe topics covered, grading breakdown, or exam expectations..."
                                    disabled={processing}
                                    aria-invalid={Boolean(errors.description)}
                                    aria-describedby={errors.description ? 'course-description-error' : undefined}
                                    {...register('description')}
                                />
                                {errors.description && (
                                    <div
                                        id="course-description-error"
                                        className="invalid-feedback d-flex align-items-center gap-1 mt-1 text-xs"
                                        style={{ display: 'flex' }}
                                    >
                                        <i className="bi bi-exclamation-circle" aria-hidden="true" />
                                        <span>{errors.description.message}</span>
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>
                </form>
            </Modal.Body>

            {/* Pinned Footer */}
            <div className="course-form-modal__footer">
                <button
                    type="button"
                    onClick={onHide}
                    disabled={processing}
                    className="course-form-modal__btn course-form-modal__btn--secondary"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    form="course-form-modal-form"
                    disabled={processing}
                    className="course-form-modal__btn course-form-modal__btn--primary"
                >
                    {processing && (
                        <span
                            className="spinner-border spinner-border-sm"
                            style={{ width: 14, height: 14, borderWidth: 2 }}
                            aria-hidden="true"
                        />
                    )}
                    <span>
                        {processing
                            ? isEditMode
                                ? 'Saving...'
                                : 'Creating...'
                            : isEditMode
                            ? 'Save Changes'
                            : 'Create Course'}
                    </span>
                </button>
            </div>
        </Modal>
    );
}
