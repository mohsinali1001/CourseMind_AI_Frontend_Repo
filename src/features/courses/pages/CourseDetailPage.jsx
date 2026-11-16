import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import PageHeader from '@/components/shared/PageHeader';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import ErrorState from '@/components/shared/ErrorState';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import CourseFormModal from '../components/CourseFormModal';
import { useCourse } from '../hooks/useCourse';
import { useUpdateCourse, useDeleteCourse } from '../hooks/useCourseMutations';
import { formatDate, formatRelativeTime } from '@/utils/formatDate';
import { ROUTES } from '@/constants/routes';

/**
 * CourseDetailPage - Detailed view for a specific academic course.
 * Displays course details, metadata, editing/deletion controls, and materials placeholder.
 */
export default function CourseDetailPage() {
    const { courseId } = useParams();
    const navigate = useNavigate();

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    const { course, isLoading, isError, error, refetch } = useCourse(courseId);

    const updateMutation = useUpdateCourse();
    const deleteMutation = useDeleteCourse();

    const handleEditSubmit = async (payload) => {
        if (!course?.id) return;
        await updateMutation.mutateAsync({ id: course.id, changes: payload });
    };

    const handleDeleteConfirm = async () => {
        if (!course?.id) return;
        await deleteMutation.mutateAsync(course.id);
        setIsDeleteDialogOpen(false);
        navigate(ROUTES.COURSES, { replace: true });
    };

    if (isLoading) {
        return (
            <div className="course-detail-loading" aria-busy="true" aria-label="Loading course details">
                <div className="placeholder-glow mb-4">
                    <span className="placeholder col-3 mb-2 rounded" style={{ height: 16 }} />
                    <h1 className="placeholder col-6 mb-3 rounded" style={{ height: 36 }} />
                    <span className="placeholder col-4 rounded" style={{ height: 16 }} />
                </div>
                <div className="card border-0 shadow-sm rounded-4 p-5 bg-white placeholder-glow">
                    <span className="placeholder col-12 mb-2 rounded" style={{ height: 18 }} />
                    <span className="placeholder col-10 mb-2 rounded" style={{ height: 18 }} />
                    <span className="placeholder col-8 mb-4 rounded" style={{ height: 18 }} />
                    <div className="d-flex gap-2">
                        <span className="placeholder col-2 rounded" style={{ height: 36 }} />
                        <span className="placeholder col-2 rounded" style={{ height: 36 }} />
                    </div>
                </div>
            </div>
        );
    }

    if (isError || !course) {
        const isNotFound = error?.response?.status === 404;
        return (
            <div className="course-detail-error">
                <ErrorState
                    title={isNotFound ? 'Course Not Found' : 'Could not load course'}
                    message={
                        isNotFound
                            ? 'The requested course does not exist or you do not have permission to view it.'
                            : error?.message || 'Unable to retrieve course details from the server.'
                    }
                    onRetry={isNotFound ? undefined : refetch}
                    retryLabel="Retry"
                />
                <div className="text-center mt-3">
                    <Link to={ROUTES.COURSES} className="btn btn-sm btn-white px-3 py-2 text-decoration-none">
                        &larr; Back to My Courses
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="course-detail-page">
            <PageHeader
                title={course.title}
                description={
                    course.course_code
                        ? `Course Code: ${course.course_code}${course.semester ? ` • Semester: ${course.semester}` : ''}`
                        : course.semester ? `Semester: ${course.semester}` : 'Academic Course Overview'
                }
                breadcrumbs={[
                    { label: 'Dashboard', to: ROUTES.DASHBOARD },
                    { label: 'My Courses', to: ROUTES.COURSES },
                    { label: course.title },
                ]}
                actions={
                    <div className="d-flex align-items-center gap-2">
                        <Button
                            variant="white"
                            size="sm"
                            onClick={() => setIsEditModalOpen(true)}
                            leftIcon={<i className="bi bi-pencil" aria-hidden="true" />}
                            className="px-3 py-2"
                        >
                            Edit Course
                        </Button>
                        <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setIsDeleteDialogOpen(true)}
                            leftIcon={<i className="bi bi-trash3" aria-hidden="true" />}
                            className="px-3 py-2"
                        >
                            Delete
                        </Button>
                    </div>
                }
            />

            <div className="row g-4">
                {/* Main Course Info & Description */}
                <div className="col-12 col-lg-8">
                    <div className="card border-0 shadow-sm rounded-4 bg-white p-4 p-md-5 mb-4">
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                            {course.course_code ? (
                                <Badge variant="primary" soft className="fs-6 px-3 py-1.5">
                                    {course.course_code}
                                </Badge>
                            ) : (
                                <Badge variant="neutral" soft className="fs-6 px-3 py-1.5">
                                    General
                                </Badge>
                            )}

                            {course.semester && (
                                <Badge variant="neutral" soft className="fs-6 px-3 py-1.5 text-secondary">
                                    <i className="bi bi-calendar3 me-1.5" aria-hidden="true" />
                                    {course.semester}
                                </Badge>
                            )}
                        </div>

                        <h2 className="h4 fw-bold text-dark mb-3">About this course</h2>

                        <div className="text-secondary text-sm lh-lg mb-4" style={{ whiteSpace: 'pre-wrap' }}>
                            {course.description || 'No detailed syllabus or course description provided yet.'}
                        </div>

                        <div className="pt-4 border-top row g-3 text-sm">
                            <div className="col-6 col-sm-4">
                                <span className="text-muted d-block text-xs text-uppercase fw-semibold mb-1">
                                    Created
                                </span>
                                <span className="text-dark fw-medium">
                                    {formatDate(course.created_at)}
                                </span>
                            </div>
                            <div className="col-6 col-sm-4">
                                <span className="text-muted d-block text-xs text-uppercase fw-semibold mb-1">
                                    Last Updated
                                </span>
                                <span className="text-dark fw-medium">
                                    {course.updated_at ? formatRelativeTime(course.updated_at) : 'Never'}
                                </span>
                            </div>
                            <div className="col-12 col-sm-4">
                                <span className="text-muted d-block text-xs text-uppercase fw-semibold mb-1">
                                    Course ID
                                </span>
                                <span className="text-dark font-monospace text-xs text-truncate d-block" title={course.id}>
                                    {course.id}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Placeholder for Study Materials & Documents (Phases 4-6) */}
                    <div className="card border-0 shadow-sm rounded-4 bg-white p-4 p-md-4">
                        <div className="d-flex align-items-center justify-content-between mb-3">
                            <h3 className="h6 fw-bold text-dark mb-0">Course Materials & Study Hub</h3>
                            <span className="badge badge-soft-neutral text-xs px-2.5 py-1 rounded-pill">
                                Next: Documents & AI
                            </span>
                        </div>
                        <p className="text-secondary text-sm mb-3">
                            Lecture slide uploads, syllabus parsing, AI assistant queries, and practice exam generation
                            will be linked directly to this course in future phases.
                        </p>
                        <div className="p-3 rounded-3 bg-light border border-dashed d-flex align-items-center justify-content-center text-muted text-sm gap-2">
                            <i className="bi bi-file-earmark-arrow-up" aria-hidden="true" />
                            <span>Document and syllabus uploads will be enabled in Phase 4</span>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info & Navigation */}
                <div className="col-12 col-lg-4">
                    <div className="card border-0 shadow-sm rounded-4 bg-white p-4 mb-4">
                        <h3 className="h6 fw-bold text-dark mb-3">Quick Navigation</h3>
                        <div className="d-grid gap-2">
                            <Link
                                to={ROUTES.COURSES}
                                className="btn btn-white d-flex align-items-center justify-content-between text-sm py-2 px-3 rounded-3"
                            >
                                <span className="d-flex align-items-center gap-2">
                                    <i className="bi bi-arrow-left text-primary" aria-hidden="true" />
                                    <span>Back to All Courses</span>
                                </span>
                                <i className="bi bi-chevron-right text-muted" aria-hidden="true" />
                            </Link>
                            <Link
                                to={ROUTES.DASHBOARD}
                                className="btn btn-white d-flex align-items-center justify-content-between text-sm py-2 px-3 rounded-3"
                            >
                                <span className="d-flex align-items-center gap-2">
                                    <i className="bi bi-speedometer2 text-primary" aria-hidden="true" />
                                    <span>Go to Dashboard</span>
                                </span>
                                <i className="bi bi-chevron-right text-muted" aria-hidden="true" />
                            </Link>
                        </div>
                    </div>

                    <div className="card border-0 shadow-sm rounded-4 bg-white p-4">
                        <h3 className="h6 fw-bold text-dark mb-2">Need to make adjustments?</h3>
                        <p className="text-secondary text-sm mb-3">
                            You can update the course title, code, semester, or syllabus description at any time.
                        </p>
                        <Button
                            variant="white"
                            size="sm"
                            onClick={() => setIsEditModalOpen(true)}
                            className="w-100 py-2"
                        >
                            <i className="bi bi-pencil me-1.5" aria-hidden="true" />
                            Edit Details
                        </Button>
                    </div>
                </div>
            </div>

            {/* Edit Course Modal */}
            <CourseFormModal
                show={isEditModalOpen}
                course={course}
                onHide={() => setIsEditModalOpen(false)}
                onSubmit={handleEditSubmit}
                isLoading={updateMutation.isPending}
            />

            {/* Delete Confirmation Dialog */}
            <ConfirmDialog
                show={isDeleteDialogOpen}
                onHide={() => setIsDeleteDialogOpen(false)}
                onConfirm={handleDeleteConfirm}
                title="Delete Course"
                message="Are you sure you want to delete this course? This action is permanent and cannot be undone."
                itemTitle={`${course.course_code ? `[${course.course_code}] ` : ''}${course.title}`}
                confirmText="Delete Course"
                confirmVariant="danger"
                isLoading={deleteMutation.isPending}
            />
        </div>
    );
}
