import { useState } from 'react';
import WelcomeHeader from '../components/WelcomeHeader';
import StatCards from '../components/StatCards';
import RoadmapBanner from '../components/RoadmapBanner';
import CourseFormModal from '@/features/courses/components/CourseFormModal';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import ErrorState from '@/components/shared/ErrorState';
import { useAuth } from '@/hooks/useAuth';
import { useCourses } from '@/features/courses/hooks/useCourses';
import { useCreateCourse, useUpdateCourse, useDeleteCourse } from '@/features/courses/hooks/useCourseMutations';

/**
 * DashboardPage - Integrated student dashboard reflecting actual authenticated user
 * data and enrolled courses from GET /courses.
 */
export default function DashboardPage() {
    const { user } = useAuth();

    // Course Modals State
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [courseToEdit, setCourseToEdit] = useState(null);
    const [courseToDelete, setCourseToDelete] = useState(null);

    // Fetch user's courses from backend
    const {
        courses,
        meta,
        isLoading,
        isError,
        error,
        refetch,
    } = useCourses({
        page: 1,
        limit: 6,
        sort_by: 'created_at',
        order: 'desc',
    });

    // Mutations
    const createMutation = useCreateCourse();
    const updateMutation = useUpdateCourse();
    const deleteMutation = useDeleteCourse();

    const handleCreateSubmit = async (payload) => {
        await createMutation.mutateAsync(payload);
    };

    const handleEditSubmit = async (payload) => {
        if (!courseToEdit?.id) return;
        await updateMutation.mutateAsync({ id: courseToEdit.id, changes: payload });
    };

    const handleDeleteConfirm = async () => {
        if (!courseToDelete?.id) return;
        await deleteMutation.mutateAsync(courseToDelete.id);
        setCourseToDelete(null);
    };

    return (
        <div className="dashboard-page">
            {/* Personalized Welcome Banner */}
            <WelcomeHeader
                user={user}
                totalCourses={meta?.total || courses.length}
                onCreateCourse={() => setIsCreateModalOpen(true)}
            />

            {/* Error State if Course Retrieval Fails */}
            {isError ? (
                <div className="mb-4">
                    <ErrorState
                        title="Could not load course dashboard data"
                        message={error?.message || 'Unable to retrieve your courses from the server. Please check your connection.'}
                        onRetry={refetch}
                        retryLabel="Retry"
                    />
                </div>
            ) : (
                <>
                    {/* Live Metric Statistics */}
                    <StatCards
                        courses={courses}
                        meta={meta}
                        isLoading={isLoading}
                    />

                    {/* Recent Courses Shelf & Upcoming Roadmap */}
                    <RoadmapBanner
                        courses={courses}
                        isLoading={isLoading}
                        onCreateCourse={() => setIsCreateModalOpen(true)}
                        onEditCourse={(c) => setCourseToEdit(c)}
                        onDeleteCourse={(c) => setCourseToDelete(c)}
                    />
                </>
            )}

            {/* Create Course Modal */}
            <CourseFormModal
                show={isCreateModalOpen}
                onHide={() => setIsCreateModalOpen(false)}
                onSubmit={handleCreateSubmit}
                isLoading={createMutation.isPending}
            />

            {/* Edit Course Modal */}
            <CourseFormModal
                show={Boolean(courseToEdit)}
                course={courseToEdit}
                onHide={() => setCourseToEdit(null)}
                onSubmit={handleEditSubmit}
                isLoading={updateMutation.isPending}
            />

            {/* Delete Confirmation Dialog */}
            <ConfirmDialog
                show={Boolean(courseToDelete)}
                onHide={() => setCourseToDelete(null)}
                onConfirm={handleDeleteConfirm}
                title="Delete Course"
                message="Are you sure you want to delete this course? All associated documents and study materials will be affected. This action cannot be undone."
                itemTitle={courseToDelete ? `${courseToDelete.course_code ? `[${courseToDelete.course_code}] ` : ''}${courseToDelete.title}` : ''}
                confirmText="Delete Course"
                confirmVariant="danger"
                isLoading={deleteMutation.isPending}
            />
        </div>
    );
}
