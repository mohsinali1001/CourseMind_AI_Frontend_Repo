import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import ErrorState from '@/components/shared/ErrorState';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import CourseWorkspaceHeader from '../components/CourseWorkspaceHeader';
import CourseWorkspaceTabs from '../components/CourseWorkspaceTabs';
import CourseWorkspaceSkeleton from '../components/CourseWorkspaceSkeleton';
import CourseFormModal from '../components/CourseFormModal';
import { useCourse } from '../hooks/useCourse';
import { useUpdateCourse, useDeleteCourse } from '../hooks/useCourseMutations';
import { COURSE_TAB, ROUTES, coursePath } from '@/constants/routes';
import { getErrorMessage, getRequestId, isNotFoundError } from '@/utils/getErrorMessage';

/**
 * CourseWorkspaceLayout - Conditional overview header + tab bar + the active tab (<Outlet />).
 * Loads the course once; every tab reads it through useCourseWorkspace().
 */
export default function CourseWorkspaceLayout() {
    const { courseId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isDeleted, setIsDeleted] = useState(false);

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
        setIsDeleted(true); // stops the refetch of the deleted course from flashing a not-found screen
        setIsDeleteDialogOpen(false);
        navigate(ROUTES.COURSES, { replace: true });
    };

    if (isDeleted) return null;
    if (isLoading) return <CourseWorkspaceSkeleton />;

    if (isError || !course) {
        const notFound = isNotFoundError(error);
        return (
            <div>
                <ErrorState
                    title={notFound ? 'Course not found' : 'Could not load this course'}
                    message={
                        notFound
                            ? 'This course does not exist or is not available to you.'
                            : getErrorMessage(error, 'Unable to retrieve the course from the server.')
                    }
                    onRetry={notFound ? undefined : refetch}
                    requestId={notFound ? null : getRequestId(error)}
                />
                <div className="text-center mt-2">
                    <Link to={ROUTES.COURSES} className="btn btn-sm btn-white">
                        <i className="bi bi-arrow-left me-2" aria-hidden="true" />
                        Back to My Courses
                    </Link>
                </div>
            </div>
        );
    }

    const overviewPath = coursePath(course.id, COURSE_TAB.OVERVIEW);
    const bareCoursePath = `/courses/${course.id}`;
    const isOverviewTab =
        location.pathname === overviewPath ||
        location.pathname === bareCoursePath ||
        location.pathname === `${bareCoursePath}/`;

    return (
        <div className="course-workspace">
            {isOverviewTab && (
                <CourseWorkspaceHeader
                    course={course}
                    onEdit={() => setIsEditModalOpen(true)}
                    onDelete={() => setIsDeleteDialogOpen(true)}
                />
            )}

            <CourseWorkspaceTabs
                courseId={course.id}
                course={course}
                isOverviewTab={isOverviewTab}
            />

            <Outlet context={{ course, openEdit: () => setIsEditModalOpen(true) }} />

            <CourseFormModal
                show={isEditModalOpen}
                course={course}
                onHide={() => setIsEditModalOpen(false)}
                onSubmit={handleEditSubmit}
                isLoading={updateMutation.isPending}
            />

            <ConfirmDialog
                show={isDeleteDialogOpen}
                onHide={() => setIsDeleteDialogOpen(false)}
                onConfirm={handleDeleteConfirm}
                title="Delete Course"
                message="This permanently deletes the course together with its documents, topics, past-paper questions, practice history and study plan. It cannot be undone."
                itemTitle={`${course.course_code ? `[${course.course_code}] ` : ''}${course.title}`}
                confirmText="Delete Course"
                confirmVariant="danger"
                isLoading={deleteMutation.isPending}
            />
        </div>
    );
}
