import { Link } from 'react-router-dom';
import PageHeader from '@/components/shared/PageHeader';
import ErrorState from '@/components/shared/ErrorState';
import AdminStatCards from '../components/AdminStatCards';
import RecentUsersCard from '../components/RecentUsersCard';
import { useAdminStats } from '../hooks/useAdminStats';
import { useAdminUsers } from '../hooks/useAdminUsers';
import { useAdminCourses } from '../hooks/useAdminCourses';
import { usePlatformHealth } from '../hooks/usePlatformHealth';
import { ROUTES } from '@/constants/routes';

/**
 * AdminDashboardPage - Executive administrative command center.
 * Integrates real GET /admin/stats, GET /admin/users, and GET /admin/courses data.
 */
export default function AdminDashboardPage() {
    const {
        stats,
        isLoading: isStatsLoading,
        isError: isStatsError,
        error: statsError,
        refetch: refetchStats,
    } = useAdminStats();

    const {
        users,
        isLoading: isUsersLoading,
    } = useAdminUsers({ limit: 5 });

    const {
        courses,
    } = useAdminCourses({ limit: 5 });

    const { health } = usePlatformHealth();

    if (isStatsError) {
        return (
            <div className="admin-dashboard-page">
                <PageHeader
                    title="Admin Overview"
                    description="Monitor platform health, verify user registrations, and audit system courses."
                    breadcrumbs={[
                        { label: 'Workspace', to: ROUTES.DASHBOARD },
                        { label: 'Admin Overview' },
                    ]}
                />
                <ErrorState
                    title="Could not load admin analytics"
                    message={statsError?.message || 'Unable to retrieve administrative statistics. Please verify backend connection.'}
                    onRetry={refetchStats}
                    retryLabel="Retry"
                />
            </div>
        );
    }

    return (
        <div className="admin-dashboard-page">
            <PageHeader
                title="Admin Overview"
                description="Monitor platform health, verify user registrations, and audit system courses."
                breadcrumbs={[
                    { label: 'Workspace', to: ROUTES.DASHBOARD },
                    { label: 'Admin Overview' },
                ]}
                actions={
                    <div className="d-flex align-items-center gap-2">
                        <Link
                            to={ROUTES.ADMIN_USERS}
                            className="btn btn-white btn-sm px-3 py-2 rounded-3 text-secondary shadow-sm text-decoration-none"
                        >
                            <i className="bi bi-people me-1.5" aria-hidden="true" />
                            <span>Users Directory</span>
                        </Link>
                        <Link
                            to={ROUTES.ADMIN_COURSES}
                            className="btn btn-gradient btn-sm px-3 py-2 rounded-3 text-white shadow-sm text-decoration-none"
                        >
                            <i className="bi bi-journal-text me-1.5" aria-hidden="true" />
                            <span>Course Inventory</span>
                        </Link>
                    </div>
                }
            />

            {/* Real Stats Cards */}
            <AdminStatCards stats={stats} isLoading={isStatsLoading} />

            <div className="row g-4 mb-4">
                {/* Recent Users Widget */}
                <div className="col-12 col-lg-6">
                    <RecentUsersCard users={users} isLoading={isUsersLoading} />
                </div>

                {/* Course Inventory Overview & Platform Health */}
                <div className="col-12 col-lg-6">
                    <div className="card border-0 shadow-sm rounded-4 bg-white p-4 h-100 d-flex flex-column justify-content-between">
                        <div>
                            <div className="d-flex align-items-center justify-content-between mb-3">
                                <h3 className="h6 fw-bold text-dark mb-0">Platform Health & Status</h3>
                                <span className="badge badge-soft-success text-xs px-2.5 py-1 rounded-pill d-inline-flex align-items-center gap-1">
                                    <span className="rounded-circle bg-success" style={{ width: 6, height: 6 }} />
                                    <span>{health.status.toUpperCase()}</span>
                                </span>
                            </div>

                            <p className="text-secondary text-sm mb-4">
                                CourseMind AI backend services, database connections, and authentication pipelines.
                            </p>

                            <div className="d-flex flex-column gap-2 mb-4">
                                <div className="d-flex align-items-center justify-content-between p-2.5 rounded-3 bg-light border text-xs">
                                    <span className="fw-semibold text-dark">
                                        <i className="bi bi-database text-primary me-2" />
                                        Supabase Database & Profiles
                                    </span>
                                    <span className="badge badge-soft-success">Operational</span>
                                </div>
                                <div className="d-flex align-items-center justify-content-between p-2.5 rounded-3 bg-light border text-xs">
                                    <span className="fw-semibold text-dark">
                                        <i className="bi bi-shield-lock text-purple me-2" />
                                        JWT Session & Refresh Tokens
                                    </span>
                                    <span className="badge badge-soft-success">Operational</span>
                                </div>
                                <div className="d-flex align-items-center justify-content-between p-2.5 rounded-3 bg-light border text-xs">
                                    <span className="fw-semibold text-dark">
                                        <i className="bi bi-cloud-arrow-up text-secondary me-2" />
                                        Document Ingestion Service
                                    </span>
                                    <span className="badge badge-soft-neutral">Phase 5 Ready</span>
                                </div>
                            </div>
                        </div>

                        <div className="pt-3 border-top d-flex align-items-center justify-content-between text-xs">
                            <span className="text-muted">
                                Total published courses: <strong className="text-dark">{stats?.total_courses || 0}</strong>
                            </span>
                            <Link to={ROUTES.ADMIN_COURSES} className="text-primary text-decoration-none fw-semibold">
                                Audit courses ({courses?.length || 0}) &rarr;
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
