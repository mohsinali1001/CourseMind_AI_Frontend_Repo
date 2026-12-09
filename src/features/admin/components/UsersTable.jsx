import { useMemo, useState } from 'react';
import Pagination from '@/components/shared/Pagination';
import EmptyState from '@/components/shared/EmptyState';
import { getInitials } from '@/utils/getInitials';
import { formatDate, formatRelativeTime } from '@/utils/formatDate';
import { ROLES } from '@/constants/roles';

/**
 * UsersTable - Administrative user directory with account status,
 * suspension details, role/self protection, and suspend/restore actions.
 */
export default function UsersTable({
    users = [],
    meta,
    currentUser = null,
    isLoading = false,
    search = '',
    onSearchChange,
    onSearchClear,
    onPageChange,
    onOpenSuspend,
    onRestore,
    restoringUserId = null,
}) {
    const [roleFilter, setRoleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    const filteredUsers = useMemo(() => {
        return users.filter((u) => {
            if (roleFilter !== 'all' && u.role !== roleFilter) {
                return false;
            }
            const status = u.account_status === 'suspended' ? 'suspended' : 'active';
            if (statusFilter !== 'all' && status !== statusFilter) {
                return false;
            }
            return true;
        });
    }, [users, roleFilter, statusFilter]);

    const hasActiveFilters = Boolean(search || roleFilter !== 'all' || statusFilter !== 'all');

    const handleResetFilters = () => {
        setRoleFilter('all');
        setStatusFilter('all');
        onSearchClear?.();
    };

    return (
        <div className="admin-table-card">
            {/* Table Toolbar */}
            <div className="admin-users-toolbar border-bottom">
                <div className="admin-users-toolbar__top px-3 px-md-4 py-3">
                    <div className="d-flex align-items-center gap-2 min-w-0">
                        <h3 className="h6 fw-bold text-dark mb-0 text-truncate">
                            Platform User Directory
                        </h3>
                        {meta?.total !== undefined && (
                            <span className="badge badge-soft-neutral text-xs px-2.5 py-1 rounded-pill tabular-nums flex-shrink-0">
                                {meta.total} {meta.total === 1 ? 'user' : 'users'}
                            </span>
                        )}
                    </div>

                    <div className="admin-users-controls">
                        <div className="position-relative admin-table-search admin-users-search">
                            <i
                                className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary"
                                aria-hidden="true"
                                style={{ pointerEvents: 'none' }}
                            />
                            <input
                                type="text"
                                className="form-control ps-5 pe-5 rounded-3 text-sm"
                                placeholder="Search by name or email..."
                                value={search}
                                onChange={(e) => onSearchChange?.(e.target.value)}
                                aria-label="Search users"
                            />
                            {search && (
                                <button
                                    type="button"
                                    className="btn btn-sm btn-link position-absolute top-50 end-0 translate-middle-y me-2 text-secondary p-0"
                                    onClick={onSearchClear}
                                    aria-label="Clear search"
                                    style={{ textDecoration: 'none' }}
                                >
                                    <i className="bi bi-x-circle-fill" aria-hidden="true" />
                                </button>
                            )}
                        </div>

                        <select
                            className="form-select form-select-sm admin-status-select"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            aria-label="Filter by account status"
                        >
                            <option value="all">Status: All</option>
                            <option value="active">Status: Active</option>
                            <option value="suspended">Status: Suspended</option>
                        </select>
                    </div>
                </div>

                {/* Role Filter Pills (real roles only: student & admin) */}
                <div className="admin-users-toolbar__filters px-3 px-md-4 py-2.5">
                    <div className="d-flex flex-wrap align-items-center gap-2">
                        <span className="admin-users-filter-label">Role</span>
                        <button
                            type="button"
                            className={`admin-role-pill ${roleFilter === 'all' ? 'is-active' : ''}`}
                            aria-pressed={roleFilter === 'all'}
                            onClick={() => setRoleFilter('all')}
                        >
                            All Roles
                        </button>
                        <button
                            type="button"
                            className={`admin-role-pill ${roleFilter === ROLES.STUDENT ? 'is-active' : ''}`}
                            aria-pressed={roleFilter === ROLES.STUDENT}
                            onClick={() => setRoleFilter(ROLES.STUDENT)}
                        >
                            Students
                        </button>
                        <button
                            type="button"
                            className={`admin-role-pill ${roleFilter === ROLES.ADMIN ? 'is-active' : ''}`}
                            aria-pressed={roleFilter === ROLES.ADMIN}
                            onClick={() => setRoleFilter(ROLES.ADMIN)}
                        >
                            Administrators
                        </button>
                    </div>

                    {hasActiveFilters && (
                        <div className="d-flex align-items-center gap-2 ms-auto">
                            <span className="text-muted text-xs tabular-nums">
                                {filteredUsers.length} shown on page
                            </span>
                            <button
                                type="button"
                                className="admin-clear-filters-btn"
                                onClick={handleResetFilters}
                            >
                                <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />
                                <span>Reset</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Table / Mobile Cards / Empty State */}
            {isLoading ? (
                <div className="p-4" aria-busy="true" aria-label="Loading users">
                    <div className="placeholder-glow d-flex flex-column gap-3">
                        {[0, 1, 2, 3, 4].map((i) => (
                            <div key={i} className="d-flex align-items-center justify-content-between p-2">
                                <div className="d-flex align-items-center gap-2 col-4">
                                    <span className="placeholder rounded-circle" style={{ width: 36, height: 36 }} />
                                    <span className="placeholder rounded col-8" style={{ height: 16 }} />
                                </div>
                                <span className="placeholder rounded col-3" style={{ height: 16 }} />
                                <span className="placeholder rounded col-2" style={{ height: 22 }} />
                                <span className="placeholder rounded col-2" style={{ height: 16 }} />
                            </div>
                        ))}
                    </div>
                </div>
            ) : filteredUsers.length === 0 ? (
                <div className="p-4">
                    <EmptyState
                        icon="bi-people"
                        iconVariant="neutral"
                        title={hasActiveFilters
                            ? 'No users matching filters'
                            : 'No users registered yet'}
                        description={
                            search
                                ? `No accounts matched "${search}". Try another keyword or clear the filters.`
                                : 'No platform student or administrator profiles matched the current filter.'
                        }
                        actionLabel={hasActiveFilters ? 'Reset Filters' : undefined}
                        onAction={hasActiveFilters ? handleResetFilters : undefined}
                    />
                </div>
            ) : (
                <>
                    {/* Desktop Table (>= 992px) */}
                    <div className="d-none d-lg-block table-responsive">
                        <table className="table table-hover align-middle mb-0 admin-users-table" style={{ minWidth: 920 }}>
                            <thead>
                                <tr>
                                    <th style={{ width: '29%' }} className="ps-4">User</th>
                                    <th style={{ width: '13%' }}>Role</th>
                                    <th style={{ width: '14%' }}>Account Status</th>
                                    <th style={{ width: '19%' }}>Suspension Details</th>
                                    <th style={{ width: '13%' }}>Last Sign-In</th>
                                    <th style={{ width: '12%' }} className="pe-4 text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {filteredUsers.map((u) => {
                                    const isAdmin = u.role === ROLES.ADMIN;
                                    const isSelf = Boolean(currentUser?.id && u.id === currentUser.id);
                                    const isProtected = isAdmin || isSelf;
                                    const isSuspended = u.account_status === 'suspended';
                                    const isRestoring = restoringUserId === u.id;

                                    return (
                                        <tr key={u.id} className={isSuspended ? 'admin-user-row-suspended' : ''}>
                                            <td className="ps-4">
                                                <div className="d-flex align-items-center gap-2.5 min-w-0">
                                                    <div
                                                        className="avatar-circle flex-shrink-0 d-flex align-items-center justify-content-center fw-bold text-white text-xs rounded-circle shadow-xs"
                                                        style={{
                                                            width: 36,
                                                            height: 36,
                                                            background: isAdmin
                                                                ? 'linear-gradient(135deg, #712ae2, #9333ea)'
                                                                : 'linear-gradient(135deg, #0077fe, #6366f1)',
                                                        }}
                                                    >
                                                        {getInitials(u.full_name)}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="d-flex align-items-center gap-1.5 min-w-0">
                                                            <span
                                                                className="fw-bold text-dark text-truncate"
                                                                style={{ fontSize: '0.875rem' }}
                                                                title={u.full_name || 'Anonymous Student'}
                                                            >
                                                                {u.full_name || 'Anonymous Student'}
                                                            </span>
                                                            {isSelf && (
                                                                <span className="admin-you-pill">YOU</span>
                                                            )}
                                                        </div>
                                                        <span
                                                            className="text-muted d-block text-truncate"
                                                            style={{ fontSize: '0.78125rem' }}
                                                            title={u.email || 'No email'}
                                                        >
                                                            {u.email || 'No email'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`admin-role-badge ${isAdmin ? 'is-admin' : 'is-student'}`}>
                                                    {isAdmin ? 'Administrator' : 'Student'}
                                                </span>
                                            </td>
                                            <td>
                                                {isSuspended ? (
                                                    <span className="admin-status-badge is-suspended">
                                                        <i className="bi bi-pause-circle-fill" aria-hidden="true" />
                                                        <span>Suspended</span>
                                                    </span>
                                                ) : (
                                                    <span className="admin-status-badge is-active">
                                                        <i className="bi bi-check-circle-fill" aria-hidden="true" />
                                                        <span>Active</span>
                                                    </span>
                                                )}
                                            </td>
                                            <td>
                                                {isSuspended ? (
                                                    <div className="d-flex flex-column gap-0.5 min-w-0">
                                                        <span className="text-danger fw-semibold text-xs text-truncate" title={u.suspended_reason || 'Suspended by administrator'}>
                                                            {u.suspended_reason || 'Suspended by administrator'}
                                                        </span>
                                                        {u.suspended_at && (
                                                            <span className="text-muted tabular-nums" style={{ fontSize: '0.7rem' }}>
                                                                {formatDate(u.suspended_at)}
                                                            </span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-muted">—</span>
                                                )}
                                            </td>
                                            <td className="text-secondary text-xs text-nowrap tabular-nums">
                                                {u.last_sign_in_at ? formatRelativeTime(u.last_sign_in_at) : 'Never signed in'}
                                            </td>
                                            <td className="pe-4 text-end">
                                                {isProtected ? (
                                                    <span
                                                        className="admin-protected-pill"
                                                        title={isSelf ? 'Your own account cannot be suspended' : 'Administrator accounts are protected'}
                                                    >
                                                        <i className="bi bi-shield-lock" aria-hidden="true" />
                                                        <span>Protected</span>
                                                    </span>
                                                ) : isSuspended ? (
                                                    <button
                                                        type="button"
                                                        disabled={isRestoring}
                                                        className="admin-user-action-btn is-restore"
                                                        onClick={() => onRestore?.(u.id)}
                                                    >
                                                        {isRestoring ? (
                                                            <>
                                                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                                                                <span>Restoring...</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />
                                                                <span>Restore</span>
                                                            </>
                                                        )}
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className="admin-user-action-btn is-suspend"
                                                        onClick={() => onOpenSuspend?.(u)}
                                                    >
                                                        <i className="bi bi-pause-circle" aria-hidden="true" />
                                                        <span>Suspend</span>
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile & Tablet Cards (< 992px) */}
                    <div className="d-lg-none p-3 d-flex flex-column gap-3 bg-light bg-opacity-50">
                        {filteredUsers.map((u) => {
                            const isAdmin = u.role === ROLES.ADMIN;
                            const isSelf = Boolean(currentUser?.id && u.id === currentUser.id);
                            const isProtected = isAdmin || isSelf;
                            const isSuspended = u.account_status === 'suspended';
                            const isRestoring = restoringUserId === u.id;

                            return (
                                <div key={u.id} className="admin-user-mobile-card">
                                    <div className="d-flex align-items-center gap-2.5 min-w-0 mb-2">
                                        <div
                                            className="avatar-circle flex-shrink-0 d-flex align-items-center justify-content-center fw-bold text-white text-xs rounded-circle"
                                            style={{
                                                width: 36,
                                                height: 36,
                                                background: isAdmin
                                                    ? 'linear-gradient(135deg, #712ae2, #9333ea)'
                                                    : 'linear-gradient(135deg, #0077fe, #6366f1)',
                                            }}
                                        >
                                            {getInitials(u.full_name)}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="d-flex align-items-center gap-1.5">
                                                <span className="fw-bold text-dark text-sm text-truncate">
                                                    {u.full_name || 'Anonymous Student'}
                                                </span>
                                                {isSelf && <span className="admin-you-pill">YOU</span>}
                                            </div>
                                            <span className="text-muted text-xs d-block text-truncate">
                                                {u.email || 'No email'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                                        <span className={`admin-role-badge ${isAdmin ? 'is-admin' : 'is-student'}`}>
                                            {isAdmin ? 'Administrator' : 'Student'}
                                        </span>
                                        {isSuspended ? (
                                            <span className="admin-status-badge is-suspended">
                                                <i className="bi bi-pause-circle-fill" aria-hidden="true" />
                                                <span>Suspended</span>
                                            </span>
                                        ) : (
                                            <span className="admin-status-badge is-active">
                                                <i className="bi bi-check-circle-fill" aria-hidden="true" />
                                                <span>Active</span>
                                            </span>
                                        )}
                                    </div>

                                    {isSuspended && (
                                        <div className="p-2 rounded-2 bg-danger bg-opacity-10 text-danger text-xs mb-2">
                                            <strong>Reason:</strong> {u.suspended_reason || 'Suspended by administrator'}
                                            {u.suspended_at ? ` · ${formatDate(u.suspended_at)}` : ''}
                                        </div>
                                    )}

                                    <div className="d-flex align-items-center justify-content-between text-xs text-muted mb-3">
                                        <span>Last Sign-In</span>
                                        <span>{u.last_sign_in_at ? formatRelativeTime(u.last_sign_in_at) : 'Never signed in'}</span>
                                    </div>

                                    {isProtected ? (
                                        <div className="admin-protected-pill w-100 justify-content-center py-2">
                                            <i className="bi bi-shield-lock" aria-hidden="true" />
                                            <span>Protected</span>
                                        </div>
                                    ) : isSuspended ? (
                                        <button
                                            type="button"
                                            disabled={isRestoring}
                                            className="admin-user-action-btn is-restore w-100 justify-content-center"
                                            style={{ minHeight: 38 }}
                                            onClick={() => onRestore?.(u.id)}
                                        >
                                            <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />
                                            <span>{isRestoring ? 'Restoring...' : 'Restore'}</span>
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            className="admin-user-action-btn is-suspend w-100 justify-content-center"
                                            style={{ minHeight: 38 }}
                                            onClick={() => onOpenSuspend?.(u)}
                                        >
                                            <i className="bi bi-pause-circle" aria-hidden="true" />
                                            <span>Suspend</span>
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </>
            )}

            {/* Pagination */}
            {meta && (
                <div className="px-4 py-3 border-top bg-light-subtle">
                    <Pagination
                        page={meta.page}
                        totalPages={meta.total_pages}
                        total={meta.total}
                        limit={meta.limit}
                        hasNext={meta.has_next}
                        hasPrev={meta.has_prev}
                        onPageChange={onPageChange}
                    />
                </div>
            )}
        </div>
    );
}
