import { useState } from 'react';
import PageHeader from '@/components/shared/PageHeader';
import ErrorState from '@/components/shared/ErrorState';
import { useAuth } from '@/hooks/useAuth';
import UsersTable from '../components/UsersTable';
import SuspendUserModal from '../components/SuspendUserModal';
import { useAdminUsers } from '../hooks/useAdminUsers';
import { useSuspendUser } from '../hooks/useSuspendUser';
import { useRestoreUser } from '../hooks/useRestoreUser';
import { useDebounce } from '@/hooks/useDebounce';
import { ROUTES } from '@/constants/routes';

/**
 * AdminUsersPage - Full user directory with pagination, search, account status,
 * suspend confirmation modal, and restore action.
 */
export default function AdminUsersPage() {
    const { user: currentUser } = useAuth();
    const [searchInput, setSearchInput] = useState('');
    const debouncedSearch = useDebounce(searchInput, 350);
    const [page, setPage] = useState(1);
    const [suspendTarget, setSuspendTarget] = useState(null);
    const [restoringUserId, setRestoringUserId] = useState(null);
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

    const suspendMutation = useSuspendUser();
    const restoreMutation = useRestoreUser();

    const handleSearchChange = (value) => {
        setSearchInput(value);
        setPage(1);
    };

    const handleSearchClear = () => {
        setSearchInput('');
        setPage(1);
    };

    const handleConfirmSuspend = async ({ userId, reason }) => {
        try {
            await suspendMutation.mutateAsync({ userId, reason });
            setSuspendTarget(null);
        } catch {
            // Error toast handled in useSuspendUser
        }
    };

    const handleRestore = async (userId) => {
        setRestoringUserId(userId);
        try {
            await restoreMutation.mutateAsync(userId);
        } catch {
            // Error toast handled in useRestoreUser
        } finally {
            setRestoringUserId(null);
        }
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
                    currentUser={currentUser}
                    isLoading={isLoading}
                    search={searchInput}
                    onSearchChange={handleSearchChange}
                    onSearchClear={handleSearchClear}
                    onPageChange={(newPage) => setPage(newPage)}
                    onOpenSuspend={setSuspendTarget}
                    onRestore={handleRestore}
                    restoringUserId={restoringUserId}
                />
            )}

            <SuspendUserModal
                user={suspendTarget}
                isPending={suspendMutation.isPending}
                onClose={() => setSuspendTarget(null)}
                onConfirm={handleConfirmSuspend}
            />
        </div>
    );
}
