import { useState } from 'react';
import PageHeader from '@/components/shared/PageHeader';
import ErrorState from '@/components/shared/ErrorState';
import UsersTable from '../components/UsersTable';
import { useAdminUsers } from '../hooks/useAdminUsers';
import { useDebounce } from '@/hooks/useDebounce';
import { ROUTES } from '@/constants/routes';

/**
 * AdminUsersPage - Full user directory with pagination, search, and role verification.
 * Powered by GET /admin/users.
 */
export default function AdminUsersPage() {
    const [searchInput, setSearchInput] = useState('');
    const debouncedSearch = useDebounce(searchInput, 350);
    const [page, setPage] = useState(1);
    const limit = 10;

    const {
        users,
        meta,
        isLoading,
        isError,
        error,
        refetch,
    } = useAdminUsers({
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
        <div className="admin-users-page">
            <PageHeader
                title="User Directory"
                description="View and audit registered student and administrator profiles."
                breadcrumbs={[
                    { label: 'Admin', to: ROUTES.ADMIN },
                    { label: 'User Directory' },
                ]}
            />

            {isError ? (
                <ErrorState
                    title="Could not load users"
                    message={error?.message || 'Unable to retrieve user profiles. Please verify network connection.'}
                    onRetry={refetch}
                    retryLabel="Retry"
                />
            ) : (
                <UsersTable
                    users={users}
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
