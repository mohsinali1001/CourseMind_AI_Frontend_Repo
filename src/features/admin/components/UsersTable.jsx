import Badge from '@/components/ui/Badge';
import Pagination from '@/components/shared/Pagination';
import EmptyState from '@/components/shared/EmptyState';
import { getInitials } from '@/utils/getInitials';
import { formatDate, formatRelativeTime } from '@/utils/formatDate';
import { ROLES } from '@/constants/roles';

/**
 * UsersTable - Professional user directory table for administrative oversight.
 */
export default function UsersTable({
    users = [],
    meta,
    isLoading = false,
    search = '',
    onSearchChange,
    onSearchClear,
    onPageChange,
}) {
    return (
        <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
            {/* Table Toolbar */}
            <div className="p-3 p-md-4 border-bottom d-flex flex-column flex-sm-row sm:align-items-center justify-content-between gap-3">
                <div className="d-flex align-items-center gap-2">
                    <h3 className="h6 fw-bold text-dark mb-0">Platform User Directory</h3>
                    {meta?.total !== undefined && (
                        <span className="badge badge-soft-neutral text-xs px-2.5 py-1 rounded-pill">
                            {meta.total} {meta.total === 1 ? 'user' : 'users'}
                        </span>
                    )}
                </div>

                <div className="position-relative" style={{ minWidth: 260 }}>
                    <i
                        className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary"
                        aria-hidden="true"
                        style={{ pointerEvents: 'none' }}
                    />
                    <input
                        type="text"
                        className="form-control ps-5 pe-5 py-2 rounded-3 text-sm"
                        placeholder="Search users by name or email..."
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
            </div>

            {/* Table or Empty State */}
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
            ) : users.length === 0 ? (
                <div className="p-4">
                    <EmptyState
                        icon="bi-people"
                        iconVariant="neutral"
                        title={search ? 'No users matching search' : 'No users registered yet'}
                        description={
                            search
                                ? `No accounts matched "${search}". Try another keyword or clear the search input.`
                                : 'No platform student or administrator profiles found in the database.'
                        }
                        actionLabel={search ? 'Clear Search' : undefined}
                        onAction={search ? onSearchClear : undefined}
                    />
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light text-secondary text-xs text-uppercase font-semibold tracking-wider">
                            <tr>
                                <th className="ps-4 py-3">User Profile</th>
                                <th className="py-3">Email Address</th>
                                <th className="py-3">Role</th>
                                <th className="py-3">Registered</th>
                                <th className="pe-4 py-3 text-end">Last Active</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y text-sm">
                            {users.map((u) => {
                                const isAdmin = u.role === ROLES.ADMIN;
                                return (
                                    <tr key={u.id}>
                                        <td className="ps-4 py-3">
                                            <div className="d-flex align-items-center gap-2.5">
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
                                                    <span className="fw-semibold text-dark d-block text-truncate">
                                                        {u.full_name || 'Anonymous Student'}
                                                    </span>
                                                    <span className="font-monospace text-muted text-xs text-truncate d-block" style={{ maxWidth: 140 }}>
                                                        {u.id}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3 text-secondary">
                                            {u.email || <span className="text-muted fst-italic">No email</span>}
                                        </td>
                                        <td className="py-3">
                                            <Badge
                                                variant={isAdmin ? 'violet' : 'primary'}
                                                soft
                                                className="fw-semibold"
                                            >
                                                {isAdmin ? 'Administrator' : 'Student'}
                                            </Badge>
                                        </td>
                                        <td className="py-3 text-secondary text-xs">
                                            {formatDate(u.created_at)}
                                        </td>
                                        <td className="pe-4 py-3 text-end text-secondary text-xs">
                                            {u.last_sign_in_at ? formatRelativeTime(u.last_sign_in_at) : 'Never'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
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
