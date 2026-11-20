import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';

const todayFormatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
});

/**
 * WelcomeHeader - Personalized welcome hero for the student dashboard.
 */
export default function WelcomeHeader({
    user,
    totalCourses = 0,
    onCreateCourse,
}) {
    const firstName = user?.full_name ? user.full_name.split(' ')[0] : 'Student';
    const [formattedDate] = useState(() => todayFormatter.format(new Date()));

    return (
        <div className="card border-0 shadow-sm rounded-4 bg-white p-4 p-md-5 mb-4 position-relative overflow-hidden dashboard-welcome-header">
            {/* Top decorative gradient hairline */}
            <div
                className="position-absolute top-0 start-0 end-0"
                style={{
                    height: 3,
                    background: 'var(--cm-gradient, linear-gradient(135deg, #0077fe 0%, #6366f1 50%, #9333ea 100%))',
                }}
            />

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
                    <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                        <span className="badge badge-soft-primary rounded-pill px-3 py-1 text-2xs fw-semibold">
                            Academic Intelligence Platform
                        </span>
                        <span className="badge bg-light text-secondary border border-light-subtle rounded-pill px-2.5 py-1 text-2xs font-monospace">
                            <i className="bi bi-calendar3 me-1.5" aria-hidden="true" />
                            {formattedDate}
                        </span>
                    </div>

                    <h1 className="h3 fw-bold text-dark mb-2 tracking-tight">
                        Welcome back, {firstName}! 👋
                    </h1>
                    <p className="text-secondary text-sm mb-0" style={{ maxWidth: '40rem', lineHeight: 1.6 }}>
                        Track your academic courses, organize lecture slide decks, practice exam questions, and prepare with AI-driven study plans.
                    </p>
                </div>

                <div className="col-12 col-lg-4 d-flex flex-wrap align-items-center justify-content-lg-end gap-2">
                    <Button
                        variant="gradient"
                        size="sm"
                        onClick={onCreateCourse}
                        leftIcon={<i className="bi bi-plus-lg" aria-hidden="true" />}
                        className="px-3.5 py-2 rounded-3 shadow-2xs text-xs fw-semibold"
                    >
                        Create Course
                    </Button>

                    <Link
                        to={ROUTES.COURSES}
                        className="btn btn-white btn-sm px-3.5 py-2 rounded-3 text-secondary border border-light-subtle shadow-2xs text-decoration-none text-xs fw-semibold d-inline-flex align-items-center gap-1.5"
                    >
                        <span>My Courses</span>
                        {totalCourses > 0 && (
                            <span className="badge badge-soft-neutral text-2xs ms-1 px-2 py-0.5 rounded-pill">
                                {totalCourses}
                            </span>
                        )}
                    </Link>
                </div>
            </div>
        </div>
    );
}
