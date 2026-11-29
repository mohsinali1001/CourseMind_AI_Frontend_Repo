import { Link } from 'react-router-dom';
import Badge from '@/components/ui/Badge';
import { getInitials } from '@/utils/getInitials';
import { formatDate } from '@/utils/formatDate';
import { ROLES } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';

/**
 * RecentUsersCard - Compact summary widget showing recent signups on the admin overview.
 */
export default function RecentUsersCard({ users = [], isLoading = false }) {
    return (
        <div className="admin-panel-card">
            <div>
                <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                    <h3 className="admin-panel-card__title">Recently Registered Users</h3>
                    <Link to={ROUTES.ADMIN_USERS} className="admin-panel-link">
                        <span>View All</span>
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                    </Link>
                </div>

                {isLoading ? (
                    <div className="placeholder-glow d-flex flex-column gap-2" aria-busy="true">
                        {[0, 1, 2, 3].map((i) => (
                            <div key={i} className="d-flex align-items-center gap-2 py-2">
                                <span className="placeholder rounded-circle" style={{ width: 36, height: 36 }} />
                                <span className="placeholder rounded col-6" style={{ height: 14 }} />
                                <span className="placeholder rounded col-3 ms-auto" style={{ height: 14 }} />
                            </div>
                        ))}
                    </div>
                ) : users.length === 0 ? (
                    <p className="text-secondary text-xs my-4 text-center">No registered users found.</p>
                ) : (
                    <div className="d-flex flex-column" style={{ gap: '10px' }}>
                        {users.slice(0, 5).map((u) => {
                            const isAdmin = u.role === ROLES.ADMIN;
                            const isSuspended = u.account_status === 'suspended';
                            return (
                                <div key={u.id} className="admin-list-row">
                                    <div className="admin-list-row__identity">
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
                                        <div className="admin-list-row__text">
                                            <span
                                                className="fw-semibold text-dark text-xs d-block text-truncate"
                                                title={u.full_name || 'Student'}
                                            >
                                                {u.full_name || 'Student'}
                                            </span>
                                            <span
                                                className="text-muted text-xs d-block text-truncate"
                                                title={u.email}
                                            >
                                                {u.email}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="admin-list-row__meta">
                                        <div className="d-flex align-items-center gap-1.5">
                                            <span className={`admin-status-badge ${isSuspended ? 'is-suspended' : 'is-active'}`}>
                                                <i
                                                    className={`bi ${isSuspended ? 'bi-pause-circle-fill' : 'bi-check-circle-fill'}`}
                                                    aria-hidden="true"
                                                />
                                                <span>{isSuspended ? 'Suspended' : 'Active'}</span>
                                            </span>
                                            <Badge
                                                variant={isAdmin ? 'violet' : 'primary'}
                                                soft
                                                className="text-xs px-2 py-0.5"
                                            >
                                                {isAdmin ? 'Admin' : 'Student'}
                                            </Badge>
                                        </div>
                                        <span className="text-muted text-xs">
                                            {formatDate(u.created_at)}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="pt-3 border-top mt-3 text-xs text-muted d-flex align-items-center justify-content-between">
                <span>Authenticated via Supabase Auth</span>
                <span className="badge badge-soft-success text-xs">Live Sync</span>
            </div>
        </div>
    );
}
