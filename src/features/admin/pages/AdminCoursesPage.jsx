import PageHeader from '@/components/shared/PageHeader';
import { ROUTES } from '@/constants/routes';

export default function AdminCoursesPage() {
    return (
        <div className="admin-courses-page">
            <PageHeader
                title="Course Inventory"
                description="Global inventory of courses created across the platform."
                breadcrumbs={[
                    { label: 'Admin', to: ROUTES.ADMIN },
                    { label: 'Courses' },
                ]}
            />

            <div className="card border-0 shadow-sm rounded-4 p-5 bg-white text-center">
                <div
                    className="badge-soft-success rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                    style={{ width: 56, height: 56 }}
                >
                    <i className="bi bi-collection fs-3 text-success" aria-hidden="true" />
                </div>
                <h2 className="h5 fw-bold text-dark mb-1">Global Course Inventory</h2>
                <p className="text-secondary text-sm mx-auto mb-0" style={{ maxWidth: '28rem' }}>
                    Platform course inventory tables will be implemented in subsequent admin phases.
                </p>
            </div>
        </div>
    );
}
