import { Link } from 'react-router-dom';
import PageHeader from '@/components/shared/PageHeader';
import { ROUTES } from '@/constants/routes';

export default function AdminDashboardPage() {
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

            <div className="row g-3 g-md-4 mb-4">
                <div className="col-12 col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                        <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="label-sm text-muted">Platform Role</span>
                            <span className="badge badge-soft-violet">Admin Level</span>
                        </div>
                        <div className="h4 fw-bold text-dark mb-1">Protected Area</div>
                        <p className="text-secondary text-xs mb-0">Role-based routing verified</p>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                        <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="label-sm text-muted">User Directory</span>
                            <div className="badge-soft-primary p-2 rounded-3">
                                <i className="bi bi-people fs-6" aria-hidden="true" />
                            </div>
                        </div>
                        <div className="h4 fw-bold text-dark mb-1">Directory Hub</div>
                        <p className="text-secondary text-xs mb-3">Auditing student & staff accounts</p>
                        <Link to={ROUTES.ADMIN_USERS} className="btn btn-sm btn-white px-3 py-1 text-decoration-none">
                            Open Directory &rarr;
                        </Link>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
                        <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="label-sm text-muted">Course Inventory</span>
                            <div className="badge-soft-success p-2 rounded-3">
                                <i className="bi bi-collection fs-6" aria-hidden="true" />
                            </div>
                        </div>
                        <div className="h4 fw-bold text-dark mb-1">Global Inventory</div>
                        <p className="text-secondary text-xs mb-3">Audit platform courses</p>
                        <Link to={ROUTES.ADMIN_COURSES} className="btn btn-sm btn-white px-3 py-1 text-decoration-none">
                            View Inventory &rarr;
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
