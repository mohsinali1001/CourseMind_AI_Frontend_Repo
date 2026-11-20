import { useState } from 'react';
import WelcomeHeader from '../components/WelcomeHeader';
import StatCards from '../components/StatCards';
import UpcomingExamsList from '../components/UpcomingExamsList';
import DashboardCourseShelf from '../components/DashboardCourseShelf';
import DashboardAIAdvisor from '../components/DashboardAIAdvisor';
import DashboardToolsGuide from '../components/DashboardToolsGuide';
import CourseFormModal from '@/features/courses/components/CourseFormModal';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import ErrorState from '@/components/shared/ErrorState';
import { useAuth } from '@/hooks/useAuth';
import { useCourses } from '@/features/courses/hooks/useCourses';
import { useCreateCourse, useUpdateCourse, useDeleteCourse } from '@/features/courses/hooks/useCourseMutations';

/**
 * DashboardPage - Integrated student dashboard connecting course workspaces,
 * upcoming exams countdown, course-scoped AI study advisor, and platform launchpad.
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
        limit: 8,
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
        <div className="dashboard-page pb-5">
            {/* 1. Personalized Welcome Banner */}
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
                    {/* 2. Live Metric Statistics */}
                    <StatCards
                        courses={courses}
                        meta={meta}
                        isLoading={isLoading}
                    />

                    {/* 3. Core Workspace Layout: 2 Columns */}
                    <div className="row g-4 align-items-start mb-4">
                        {/* Left column: Upcoming Exams & Course Workspaces Shelf */}
                        <div className="col-12 col-xl-8">
                            {/* Upcoming Exams Chronological Schedule */}
                            <UpcomingExamsList
                                courses={courses}
                                isLoading={isLoading}
                                onSetExamDate={(course) => setCourseToEdit(course)}
                            />

                            {/* Active Course Workspaces Shelf */}
                            <DashboardCourseShelf
                                courses={courses}
                                isLoading={isLoading}
                                onCreateCourse={() => setIsCreateModalOpen(true)}
                                onEditCourse={(c) => setCourseToEdit(c)}
                                onDeleteCourse={(c) => setCourseToDelete(c)}
                            />
                        </div>

                        {/* Right column: Course-Scoped AI Advisor & Quick Launchpad */}
                        <div className="col-12 col-xl-4">
                            <DashboardAIAdvisor courses={courses} />
                        </div>
                    </div>

                    {/* 4. Complete Platform Study Modules Guide */}
                    <DashboardToolsGuide courses={courses} />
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

            {/* Delete Course Confirmation Dialog */}
            <ConfirmDialog
                show={Boolean(courseToDelete)}
                onHide={() => setCourseToDelete(null)}
                onConfirm={handleDeleteConfirm}
                title="Delete Course Workspace"
                itemTitle={courseToDelete?.title}
                message="Are you sure you want to delete this course workspace? All associated documents, syllabus topics, and practice questions will be permanently removed."
                confirmText="Delete Course"
                confirmVariant="danger"
                isLoading={deleteMutation.isPending}
            />
        </div>
    );
}
