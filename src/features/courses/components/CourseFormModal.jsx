import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { courseFormSchema, sanitizeCoursePayload } from '../schemas';
import { getFieldErrors, getErrorMessage } from '@/utils/getErrorMessage';

/**
 * CourseFormModal - Handles both Course Creation and Editing with Zod validation,
 * character counting, and server-side error mapping.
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
        control,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(courseFormSchema),
        defaultValues: {
            title: '',
            course_code: '',
            semester: '',
            description: '',
        },
    });

    const descriptionValue = useWatch({ control, name: 'description' }) || '';
    const titleValue = useWatch({ control, name: 'title' }) || '';

    // Synchronize form values whenever modal opens or active course changes
    useEffect(() => {
        if (show) {
            if (course) {
                reset({
                    title: course.title || '',
                    course_code: course.course_code || '',
                    semester: course.semester || '',
                    description: course.description || '',
                });
            } else {
                reset({
                    title: '',
                    course_code: '',
                    semester: '',
                    description: '',
                });
            }
        }
    }, [show, course, reset]);

    const handleFormSubmit = async (values) => {
        const payload = sanitizeCoursePayload(values);

        try {
            await onSubmit(payload);
            reset();
            onHide();
        } catch (error) {
            // Map server-side validation error details to field errors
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

    return (
        <Modal
            show={show}
            onHide={processing ? undefined : onHide}
            title={isEditMode ? 'Edit Course' : 'Create New Course'}
            subtitle={
                isEditMode
                    ? 'Update course details and syllabus metadata.'
                    : 'Add a new course to your workspace to organize study materials and exams.'
            }
            backdrop={processing ? 'static' : true}
            keyboard={!processing}
            closeButton={!processing}
            size="lg"
        >
            <form onSubmit={handleSubmit(handleFormSubmit)} noValidate>
                {errors.root && (
                    <div className="alert alert-danger d-flex align-items-center gap-2 mb-3 py-2 text-sm" role="alert">
                        <i className="bi bi-exclamation-octagon-fill" aria-hidden="true" />
                        <span>{errors.root.message}</span>
                    </div>
                )}

                <div className="row g-3">
                    {/* Course Title */}
                    <div className="col-12">
                        <Input
                            label="Course Title"
                            id="course-title"
                            required
                            placeholder="e.g. Distributed Systems & Cloud Computing"
                            disabled={processing}
                            error={errors.title?.message}
                            helperText={`${titleValue.length}/200 characters`}
                            leftIcon={<i className="bi bi-journal-text" aria-hidden="true" />}
                            {...register('title')}
                        />
                    </div>

                    {/* Course Code */}
                    <div className="col-12 col-md-6">
                        <Input
                            label="Course Code"
                            id="course-code"
                            placeholder="e.g. CS-401"
                            disabled={processing}
                            error={errors.course_code?.message}
                            helperText="Optional academic course identifier"
                            leftIcon={<i className="bi bi-upc-scan" aria-hidden="true" />}
                            {...register('course_code')}
                        />
                    </div>

                    {/* Semester */}
                    <div className="col-12 col-md-6">
                        <Input
                            label="Semester / Term"
                            id="course-semester"
                            placeholder="e.g. Fall 2025 or Term 1"
                            disabled={processing}
                            error={errors.semester?.message}
                            helperText="Optional academic term or year"
                            leftIcon={<i className="bi bi-calendar-range" aria-hidden="true" />}
                            {...register('semester')}
                        />
                    </div>

                    {/* Description */}
                    <div className="col-12">
                        <div className="form-group">
                            <div className="d-flex align-items-center justify-content-between mb-2">
                                <label
                                    htmlFor="course-description"
                                    className="form-label text-xs font-semibold text-uppercase tracking-wider mb-0"
                                >
                                    Description
                                </label>
                                <span className="text-muted text-xs">
                                    {descriptionValue.length}/2000
                                </span>
                            </div>
                            <textarea
                                id="course-description"
                                rows={4}
                                className={`form-control ${errors.description ? 'is-invalid' : ''}`}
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
                            <div className="form-text text-muted text-xs mt-1">
                                Brief overview of what this course covers.
                            </div>
                        </div>
                    </div>
                </div>

                <div className="d-flex align-items-center justify-content-end gap-2 pt-4 mt-3 border-top">
                    <Button
                        variant="white"
                        size="sm"
                        onClick={onHide}
                        disabled={processing}
                        className="px-3 py-2"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="gradient"
                        size="sm"
                        isLoading={processing}
                        loadingText={isEditMode ? 'Saving changes...' : 'Creating course...'}
                        className="px-4 py-2 rounded-3 shadow-sm"
                    >
                        {isEditMode ? 'Save Changes' : 'Create Course'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
