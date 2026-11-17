import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';

/**
 * WelcomeHeader - Personalized welcome hero for the student dashboard.
 */
export default function WelcomeHeader({
    user,
    totalCourses = 0,
    onCreateCourse,
}) {
    const firstName = user?.full_name ? user.full_name.split(' ')[0] : 'Student';

    return (
        <div className="card border-0 shadow-sm rounded-4 bg-white p-4 p-md-5 mb-4 position-relative overflow-hidden">
            {/* Subtle optical background gradient flair */}
            <div
                className="position-absolute top-0 end-0 rounded-circle"
                style={{
                    width: '320px',
                    height: '320px',
                    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, rgba(255, 255, 255, 0) 70%)',
                    pointerEvents: 'none',
                    transform: 'translate(20%, -30%)',
                }}
            />

            <div className="row align-items-center g-4 position-relative" style={{ zIndex: 1 }}>
                <div className="col-12 col-lg-8">
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <span className="badge badge-soft-primary rounded-pill px-3 py-1 text-xs fw-semibold">
                            Academic Intelligence Platform
                        </span>
                        <span className="text-secondary text-xs d-none d-sm-inline">
                            • University Semester Hub
                        </span>
                    </div>

                    <h1 className="h3 fw-bold text-dark mb-2 tracking-tight">
                        Welcome back, {firstName}! 👋
                    </h1>
                    <p className="text-secondary text-sm mb-0" style={{ maxWidth: '38rem', lineHeight: 1.6 }}>
                        Track your academic courses, organize lecture slides and syllabus documents, and prepare for upcoming exams with CourseMind AI.
                    </p>
                </div>

                <div className="col-12 col-lg-4 d-flex flex-wrap align-items-center justify-content-lg-end gap-2">
                    <Button
                        variant="gradient"
                        size="sm"
                        onClick={onCreateCourse}
                        leftIcon={<i className="bi bi-plus-lg" aria-hidden="true" />}
                        className="px-3 py-2 rounded-3 shadow-sm"
                    >
                        Create Course
                    </Button>

                    <Link
                        to={ROUTES.COURSES}
                        className="btn btn-white btn-sm px-3 py-2 rounded-3 text-secondary shadow-sm text-decoration-none"
                    >
                        <span>My Courses</span>
                        {totalCourses > 0 && (
                            <span className="badge badge-soft-neutral text-xs ms-1.5 px-2 py-0.5 rounded-pill">
                                {totalCourses}
                            </span>
                        )}
                    </Link>
                </div>
            </div>
        </div>
    );
}
