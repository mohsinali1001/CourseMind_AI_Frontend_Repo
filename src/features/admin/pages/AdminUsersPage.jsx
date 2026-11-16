import PageHeader from '@/components/shared/PageHeader';
import { ROUTES } from '@/constants/routes';

export default function AdminUsersPage() {
    return (
        <div className="admin-users-page">
            <PageHeader
                title="User Directory"
                description="View registered student and administrator accounts."
                breadcrumbs={[
                    { label: 'Admin', to: ROUTES.ADMIN },
                    { label: 'Users' },
                ]}
            />

            <div className="card border-0 shadow-sm rounded-4 p-5 bg-white text-center">
                <div
                    className="badge-soft-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                    style={{ width: 56, height: 56 }}
                >
                    <i className="bi bi-people fs-3 text-primary" aria-hidden="true" />
                </div>
                <h2 className="h5 fw-bold text-dark mb-1">User Management</h2>
                <p className="text-secondary text-sm mx-auto mb-0" style={{ maxWidth: '28rem' }}>
                    User auditing table will be implemented in subsequent admin phases.
                </p>
            </div>
        </div>
    );
}
