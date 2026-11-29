import { useState } from 'react';
import PageHeader from '@/components/shared/PageHeader';
import ErrorState from '@/components/shared/ErrorState';
import CoursesTable from '../components/CoursesTable';
import { useAdminCourses } from '../hooks/useAdminCourses';
import { useDebounce } from '@/hooks/useDebounce';
import { ROUTES } from '@/constants/routes';

/**
 * AdminCoursesPage - Global course inventory for administrators.
 * Powered by GET /admin/courses.
 */
export default function AdminCoursesPage() {
    const [searchInput, setSearchInput] = useState('');
    const debouncedSearch = useDebounce(searchInput, 350);
    const [page, setPage] = useState(1);
    const limit = 10;

    const {
        courses,
        meta,
        isLoading,
        isError,
        error,
        refetch,
    } = useAdminCourses({
        page,
        limit,
        search: debouncedSearch,
    });

    const handleSearchChange = (value) => {
        setSearchInput(value);
        setPage(1);
    };

    const handleSearchClear = () => {
        setSearchInput('');
        setPage(1);
    };

    return (
        <div className="admin-courses-page">
            <PageHeader
                title="Course Inventory"
                description="Global inventory of all academic courses published across the platform."
                breadcrumbs={[
                    { label: 'Admin', to: ROUTES.ADMIN },
                    { label: 'Course Inventory' },
                ]}
                className="mb-2"
            />
            <p className="text-secondary text-xs d-flex align-items-center gap-1.5 mb-4">
                <i className="bi bi-lock" aria-hidden="true" />
                <span>Read-only inventory. Course content is private to the student who owns it.</span>
            </p>

            {isError ? (
                <ErrorState
                    title="Could not load course inventory"
                    message={error?.message || 'Unable to retrieve course records. Please verify network connection.'}
                    onRetry={refetch}
                    retryLabel="Retry"
                />
            ) : (
                <CoursesTable
                    courses={courses}
                    meta={meta}
                    isLoading={isLoading}
                    search={searchInput}
                    onSearchChange={handleSearchChange}
                    onSearchClear={handleSearchClear}
                    onPageChange={(newPage) => setPage(newPage)}
                />
            )}
        </div>
    );
}
