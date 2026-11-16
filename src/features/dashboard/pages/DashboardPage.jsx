import { Link } from 'react-router-dom';
import PageHeader from '@/components/shared/PageHeader';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';

export default function DashboardPage() {
    const { user } = useAuth();

    return (
        <div className="dashboard-page">
            <PageHeader
                title={`Welcome, ${user?.full_name || 'Student'}!`}
                description="Your academic intelligence dashboard. Track courses, review materials, and prepare for exams."
                actions={
                    <Link to={ROUTES.COURSES} className="btn btn-gradient btn-sm px-3 py-2 rounded-3 text-decoration-none shadow-sm">
                        <i className="bi bi-journal-plus me-1" aria-hidden="true" />
                        <span>View Courses</span>
                    </Link>
                }
            />

            {/* Quick Overview Cards */}
            <div className="row g-3 g-md-4 mb-4">
                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="card h-100 border-0 shadow-sm rounded-4 p-3 bg-white">
                        <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="label-sm text-muted">Active Courses</span>
                            <div className="badge-soft-primary p-2 rounded-3">
                                <i className="bi bi-journal-bookmark fs-5" aria-hidden="true" />
                            </div>
                        </div>
                        <div className="h3 fw-bold text-dark mb-1">Enrolled</div>
                        <p className="text-secondary text-xs mb-0">Course management ready for Phase 3</p>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="card h-100 border-0 shadow-sm rounded-4 p-3 bg-white">
                        <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="label-sm text-muted">AI Synthesis</span>
                            <div className="badge-soft-success p-2 rounded-3">
                                <i className="bi bi-stars fs-5" aria-hidden="true" />
                            </div>
                        </div>
                        <div className="h3 fw-bold text-dark mb-1">Roadmap</div>
                        <p className="text-secondary text-xs mb-0">Document processing & analysis</p>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="card h-100 border-0 shadow-sm rounded-4 p-3 bg-white">
                        <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="label-sm text-muted">Exam Prep</span>
                            <div className="badge-soft-warning p-2 rounded-3">
                                <i className="bi bi-file-earmark-check fs-5" aria-hidden="true" />
                            </div>
                        </div>
                        <div className="h3 fw-bold text-dark mb-1">Past Papers</div>
                        <p className="text-secondary text-xs mb-0">Topic extraction & frequency</p>
                    </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                    <div className="card h-100 border-0 shadow-sm rounded-4 p-3 bg-white">
                        <div className="d-flex align-items-center justify-content-between mb-2">
                            <span className="label-sm text-muted">Practice</span>
                            <div className="badge-soft-violet p-2 rounded-3">
                                <i className="bi bi-patch-question fs-5 text-purple" aria-hidden="true" />
                            </div>
                        </div>
                        <div className="h3 fw-bold text-dark mb-1">Flashcards</div>
                        <p className="text-secondary text-xs mb-0">Adaptive MCQ quiz engine</p>
                    </div>
                </div>
            </div>

            {/* Welcome banner */}
            <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
                <div className="row align-items-center g-4">
                    <div className="col-lg-8">
                        <span className="badge badge-soft-primary rounded-pill px-3 py-1 text-xs mb-2">
                            Phase 2 Complete • Application Shell Active
                        </span>
                        <h2 className="h4 fw-bold text-dark mb-2">
                            Academic Workspace Navigation Active
                        </h2>
                        <p className="text-secondary text-sm mb-3">
                            The responsive sidebar, top navbar, role-based security guards, and session persistence
                            are fully operational. Course creation, document ingestion, and AI study assistants will
                            integrate into this layout in upcoming phases.
                        </p>
                        <div className="d-flex flex-wrap gap-2">
                            <Link to={ROUTES.COURSES} className="btn btn-sm btn-white px-3 py-2 text-decoration-none">
                                Go to My Courses &rarr;
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
