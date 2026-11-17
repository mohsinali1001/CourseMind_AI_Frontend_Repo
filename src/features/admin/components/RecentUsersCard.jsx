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
        <div className="card border-0 shadow-sm rounded-4 bg-white p-4 h-100 d-flex flex-column justify-content-between">
            <div>
                <div className="d-flex align-items-center justify-content-between mb-3">
                    <h3 className="h6 fw-bold text-dark mb-0">Recently Registered Users</h3>
                    <Link
                        to={ROUTES.ADMIN_USERS}
                        className="text-primary text-xs text-decoration-none fw-semibold hover-primary"
                    >
                        View All &rarr;
                    </Link>
                </div>

                {isLoading ? (
                    <div className="placeholder-glow d-flex flex-column gap-2" aria-busy="true">
                        {[0, 1, 2, 3].map((i) => (
                            <div key={i} className="d-flex align-items-center gap-2 py-2">
                                <span className="placeholder rounded-circle" style={{ width: 32, height: 32 }} />
                                <span className="placeholder rounded col-6" style={{ height: 14 }} />
                                <span className="placeholder rounded col-3 ms-auto" style={{ height: 14 }} />
                            </div>
                        ))}
                    </div>
                ) : users.length === 0 ? (
                    <p className="text-secondary text-xs my-4 text-center">No registered users found.</p>
                ) : (
                    <div className="d-flex flex-column gap-2.5">
                        {users.slice(0, 5).map((u) => {
                            const isAdmin = u.role === ROLES.ADMIN;
                            return (
                                <div
                                    key={u.id}
                                    className="d-flex align-items-center justify-content-between p-2 rounded-3 bg-light border border-light-subtle"
                                >
                                    <div className="d-flex align-items-center gap-2 min-w-0">
                                        <div
                                            className="avatar-circle flex-shrink-0 d-flex align-items-center justify-content-center fw-bold text-white text-xs rounded-circle"
                                            style={{
                                                width: 32,
                                                height: 32,
                                                background: isAdmin
                                                    ? 'linear-gradient(135deg, #712ae2, #9333ea)'
                                                    : 'linear-gradient(135deg, #0077fe, #6366f1)',
                                            }}
                                        >
                                            {getInitials(u.full_name)}
                                        </div>
                                        <div className="min-w-0">
                                            <span className="fw-semibold text-dark text-xs d-block text-truncate">
                                                {u.full_name || 'Student'}
                                            </span>
                                            <span className="text-muted text-xs d-block text-truncate">
                                                {u.email}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="d-flex flex-column align-items-end flex-shrink-0 ms-2">
                                        <Badge
                                            variant={isAdmin ? 'violet' : 'primary'}
                                            soft
                                            className="text-xs px-2 py-0.5"
                                        >
                                            {isAdmin ? 'Admin' : 'Student'}
                                        </Badge>
                                        <span className="text-muted text-xs mt-0.5">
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
