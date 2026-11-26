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

function formatServiceBadge(status) {
    const normalized = String(status || '').toLowerCase();
    if (normalized === 'healthy') {
        return { label: 'Healthy', cls: 'badge-soft-success' };
    }
    if (normalized === 'online' || normalized === 'operational') {
        return { label: 'Operational', cls: 'badge-soft-success' };
    }
    if (normalized === 'standby') {
        return { label: 'Standby', cls: 'badge-soft-neutral' };
    }
    if (normalized === 'degraded' || normalized === 'error') {
        return { label: 'Degraded', cls: 'badge-soft-warning' };
    }
    return { label: 'Checking...', cls: 'badge-soft-neutral' };
}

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

    const { health, isLoading: isHealthLoading } = usePlatformHealth();

    const apiBadge = formatServiceBadge(isHealthLoading ? 'checking' : health?.status);
    const dbBadge = formatServiceBadge(isHealthLoading ? 'checking' : health?.services?.database);
    const workerBadge = formatServiceBadge(isHealthLoading ? 'checking' : health?.services?.storage);

    const serviceRows = [
        {
            id: 'api',
            label: 'Backend API Server',
            icon: 'bi-hdd-network text-primary',
            badge: apiBadge,
        },
        {
            id: 'db',
            label: 'Supabase Database & Auth',
            icon: 'bi-database text-purple',
            badge: dbBadge,
        },
        {
            id: 'worker',
            label: 'AI & Document Worker',
            icon: 'bi-cpu text-secondary',
            badge: workerBadge,
        },
    ];

    if (isStatsError) {
        return (
            <div className="admin-dashboard-page">
                <PageHeader
                    title="Admin Overview"
                    description="Monitor platform health, recent user registrations, and system-wide courses."
                    breadcrumbs={[
                        { label: 'Admin Console', to: ROUTES.ADMIN },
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
                description="Monitor platform health, recent user registrations, and system-wide courses."
                breadcrumbs={[
                    { label: 'Admin Console', to: ROUTES.ADMIN },
                    { label: 'Admin Overview' },
                ]}
                actions={
                    <div className="admin-header-actions">
                        <Link to={ROUTES.ADMIN_USERS} className="admin-btn-secondary">
                            <i className="bi bi-people" aria-hidden="true" />
                            <span>Users Directory</span>
                        </Link>
                        <Link to={ROUTES.ADMIN_COURSES} className="admin-btn-primary">
                            <i className="bi bi-journal-text" aria-hidden="true" />
                            <span>Course Inventory</span>
                        </Link>
                    </div>
                }
            />

            {/* Real Stats Cards */}
            <AdminStatCards stats={stats} isLoading={isStatsLoading} />

            {/* 2-Column Content Grid */}
            <div className="admin-content-grid">
                {/* Recent Users Widget */}
                <RecentUsersCard users={users} isLoading={isUsersLoading} />

                {/* Platform Health & Status */}
                <div className="admin-panel-card">
                    <div>
                        <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                            <h3 className="admin-panel-card__title">Platform Health &amp; Status</h3>
                            <span className={`badge ${apiBadge.cls} text-xs px-2.5 py-1 rounded-pill d-inline-flex align-items-center gap-1`}>
                                <span className="rounded-circle bg-success" style={{ width: 6, height: 6 }} />
                                <span>{apiBadge.label}</span>
                            </span>
                        </div>

                        <p className="text-secondary text-sm mb-3">
                            CourseMind AI backend services, database connections, and document processing pipeline.
                        </p>

                        <div className="d-flex flex-column gap-2 mb-4">
                            {serviceRows.map((row) => (
                                <div key={row.id} className="admin-health-row text-xs">
                                    <div className="admin-health-row__left">
                                        <i className={`bi ${row.icon} flex-shrink-0`} aria-hidden="true" />
                                        <span className="fw-semibold text-dark text-truncate">{row.label}</span>
                                    </div>
                                    <span className={`badge ${row.badge.cls} flex-shrink-0`}>
                                        {row.badge.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pt-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2 text-xs">
                        <span className="text-muted">
                            Total published courses: <strong className="text-dark">{stats?.total_courses || 0}</strong>
                        </span>
                        <Link to={ROUTES.ADMIN_COURSES} className="admin-panel-link">
                            <span>Audit courses ({courses?.length || 0})</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
