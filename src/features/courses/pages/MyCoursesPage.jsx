import { useState } from 'react';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import Pagination from '@/components/shared/Pagination';
import CourseToolbar from '../components/CourseToolbar';
import CourseCard from '../components/CourseCard';
import CourseRow from '../components/CourseRow';
import CourseListSkeleton from '../components/CourseListSkeleton';
import CourseFormModal from '../components/CourseFormModal';
import { useCourses } from '../hooks/useCourses';
import { useCreateCourse, useUpdateCourse, useDeleteCourse } from '../hooks/useCourseMutations';
import { useDebounce } from '@/hooks/useDebounce';
import { ROUTES } from '@/constants/routes';

/**
 * MyCoursesPage - Primary course management hub for students.
 * Supports CRUD, debounced search, server-side sorting, pagination, and empty/error states.
 */
export default function MyCoursesPage() {
    // Search, filter, and pagination state
    const [searchInput, setSearchInput] = useState('');
    const debouncedSearch = useDebounce(searchInput, 350);
    const [page, setPage] = useState(1);
    const limit = 9;
    const [sortBy, setSortBy] = useState('created_at');
    const [order, setOrder] = useState('desc');
    const [viewMode, setViewMode] = useState('grid');

    // Modals state
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [courseToEdit, setCourseToEdit] = useState(null);
    const [courseToDelete, setCourseToDelete] = useState(null);

    const handleSearchInput = (value) => {
        setSearchInput(value);
        setPage(1);
    };

    // Data fetching
    const {
        courses,
        meta,
        isLoading,
        isError,
        error,
        refetch,
    } = useCourses({
        page,
        limit,
        search: debouncedSearch,
        sort_by: sortBy,
        order,
    });

    // Mutations
    const createMutation = useCreateCourse();
    const updateMutation = useUpdateCourse();
    const deleteMutation = useDeleteCourse();

    // Handlers
    const handleSortChange = (newSortBy, newOrder) => {
        setSortBy(newSortBy);
        setOrder(newOrder);
        setPage(1);
    };

    const handleSearchClear = () => {
        setSearchInput('');
        setPage(1);
    };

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

        // If last item on the page was deleted, step back one page
        if (courses.length === 1 && page > 1) {
            setPage((prev) => prev - 1);
        }
        setCourseToDelete(null);
    };

    return (
        <div className="courses-page">
            <PageHeader
                title="My Courses"
                description="Manage your academic courses and organize your exam preparation."
                breadcrumbs={[
                    { label: 'Dashboard', to: ROUTES.DASHBOARD },
                    { label: 'My Courses' },
                ]}
                actions={
                    <button
                        type="button"
                        className="btn btn-gradient btn-sm px-3 py-2 rounded-3 shadow-sm d-flex align-items-center gap-1.5"
                        onClick={() => setIsCreateModalOpen(true)}
                    >
                        <i className="bi bi-plus-lg" aria-hidden="true" />
                        <span>Add Course</span>
                    </button>
                }
            />

            {/* Course Toolbar */}
            <CourseToolbar
                search={searchInput}
                onSearchChange={handleSearchInput}
                onSearchClear={handleSearchClear}
                sortBy={sortBy}
                order={order}
                onSortChange={handleSortChange}
                onAddCourse={() => setIsCreateModalOpen(true)}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                totalCourses={meta?.total || 0}
            />

            {/* Main Content Area */}
            {isError ? (
                <ErrorState
                    title="Could not load courses"
                    message={error?.message || 'Unable to retrieve your courses from the server. Please check your connection and try again.'}
                    onRetry={refetch}
                    retryLabel="Retry"
                />
            ) : isLoading ? (
                <CourseListSkeleton count={limit} viewMode={viewMode} />
            ) : courses.length === 0 ? (
                debouncedSearch ? (
                    <EmptyState
                        icon="bi-search"
                        iconVariant="neutral"
                        title="No matching courses"
                        description={`No courses matched "${debouncedSearch}". Try another search term or clear your search.`}
                        actionLabel="Clear Search"
                        actionIcon="bi-x-lg"
                        onAction={handleSearchClear}
                    />
                ) : (
                    <EmptyState
                        icon="bi-journal-bookmark"
                        iconVariant="primary"
                        title="No courses yet"
                        description="Start organizing your academic workspace by adding your first course."
                        actionLabel="Add Your First Course"
                        actionIcon="bi-plus-lg"
                        onAction={() => setIsCreateModalOpen(true)}
                    />
                )
            ) : (
                <>
                    {viewMode === 'grid' ? (
                        <div className="row g-4">
                            {courses.map((course) => (
                                <div key={course.id} className="col-12 col-md-6 col-xl-4">
                                    <CourseCard
                                        course={course}
                                        onEdit={(c) => setCourseToEdit(c)}
                                        onDelete={(c) => setCourseToDelete(c)}
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="d-flex flex-column gap-2">
                            {courses.map((course) => (
                                <CourseRow
                                    key={course.id}
                                    course={course}
                                    onEdit={(c) => setCourseToEdit(c)}
                                    onDelete={(c) => setCourseToDelete(c)}
                                />
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    <div className="mt-4">
                        <Pagination
                            page={meta.page}
                            totalPages={meta.total_pages}
                            total={meta.total}
                            limit={meta.limit}
                            hasNext={meta.has_next}
                            hasPrev={meta.has_prev}
                            onPageChange={(newPage) => setPage(newPage)}
                        />
                    </div>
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
