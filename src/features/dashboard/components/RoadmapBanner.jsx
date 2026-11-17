import { Link } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import CourseCard from '@/features/courses/components/CourseCard';
import { ROUTES } from '@/constants/routes';

/**
 * RoadmapBanner - Student workspace hub featuring recent courses,
 * empty states, and upcoming feature roadmap milestones.
 */
export default function RoadmapBanner({
    courses = [],
    isLoading = false,
    onCreateCourse,
    onEditCourse,
    onDeleteCourse,
}) {
    const recentCourses = courses.slice(0, 3);

    return (
        <div className="dashboard-content-area">
            {/* Recent Courses Section Header */}
            <div className="d-flex align-items-center justify-content-between mb-3">
                <div>
                    <h2 className="h5 fw-bold text-dark mb-0">Recent Courses</h2>
                    <span className="text-secondary text-xs">
                        Direct access to your academic workspaces and study materials
                    </span>
                </div>
                {courses.length > 0 && (
                    <Link
                        to={ROUTES.COURSES}
                        className="text-primary text-xs text-decoration-none fw-semibold hover-primary"
                    >
                        View All Courses ({courses.length}) &rarr;
                    </Link>
                )}
            </div>

            {/* Courses Grid or Empty State */}
            {isLoading ? (
                <div className="row g-4 mb-5" aria-busy="true">
                    {[0, 1, 2].map((i) => (
                        <div key={i} className="col-12 col-md-6 col-xl-4">
                            <div className="card h-100 border border-light-subtle shadow-sm rounded-4 bg-white p-4 placeholder-glow">
                                <span className="placeholder rounded col-3 mb-3" style={{ height: 22 }} />
                                <span className="placeholder rounded col-8 mb-2" style={{ height: 24 }} />
                                <span className="placeholder rounded col-12 mb-1" style={{ height: 14 }} />
                                <span className="placeholder rounded col-10 mb-4" style={{ height: 14 }} />
                                <div className="pt-3 border-top d-flex justify-content-between">
                                    <span className="placeholder rounded col-4" style={{ height: 14 }} />
                                    <span className="placeholder rounded col-3" style={{ height: 26 }} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : recentCourses.length === 0 ? (
                <div className="mb-5">
                    <EmptyState
                        icon="bi-journal-plus"
                        iconVariant="primary"
                        title="No courses created yet"
                        description="Start organizing your university courses, lecture slide decks, and exam prep in one unified workspace."
                        actionLabel="Add Your First Course"
                        actionIcon="bi-plus-lg"
                        onAction={onCreateCourse}
                    />
                </div>
            ) : (
                <div className="row g-4 mb-5">
                    {recentCourses.map((course) => (
                        <div key={course.id} className="col-12 col-md-6 col-xl-4">
                            <CourseCard
                                course={course}
                                onEdit={onEditCourse}
                                onDelete={onDeleteCourse}
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* Platform Roadmap Milestone Banner */}
            <div className="card border-0 shadow-sm rounded-4 bg-white p-4 p-md-5">
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
                    <div>
                        <span className="badge badge-soft-violet rounded-pill px-3 py-1 text-xs mb-2">
                            CourseMind AI Roadmap
                        </span>
                        <h3 className="h5 fw-bold text-dark mb-1">
                            Academic Intelligence Pipeline
                        </h3>
                        <p className="text-secondary text-sm mb-0">
                            Upcoming AI capabilities integrated directly into each course workspace.
                        </p>
                    </div>

                    <Link
                        to={ROUTES.COURSES}
                        className="btn btn-white btn-sm px-3 py-2 rounded-3 text-secondary shadow-sm text-decoration-none align-self-start align-self-md-center text-nowrap"
                    >
                        Browse Course Workspaces &rarr;
                    </Link>
                </div>

                <div className="row g-3">
                    <div className="col-12 col-sm-6 col-lg-3">
                        <div className="p-3 rounded-3 bg-light border h-100">
                            <div className="d-flex align-items-center gap-2 mb-1.5">
                                <i className="bi bi-folder-check text-primary fs-5" />
                                <span className="fw-bold text-dark text-xs">Phase 5: Document Hub</span>
                            </div>
                            <p className="text-secondary text-xs mb-0">
                                PDF slide ingestion, syllabus parsing, and lecture chunking.
                            </p>
                        </div>
                    </div>

                    <div className="col-12 col-sm-6 col-lg-3">
                        <div className="p-3 rounded-3 bg-light border h-100">
                            <div className="d-flex align-items-center gap-2 mb-1.5">
                                <i className="bi bi-stars text-primary fs-5" />
                                <span className="fw-bold text-dark text-xs">Phase 6: AI Assistant</span>
                            </div>
                            <p className="text-secondary text-xs mb-0">
                                Contextual tutor calibrated exclusively to your course slides.
                            </p>
                        </div>
                    </div>

                    <div className="col-12 col-sm-6 col-lg-3">
                        <div className="p-3 rounded-3 bg-light border h-100">
                            <div className="d-flex align-items-center gap-2 mb-1.5">
                                <i className="bi bi-journal-text text-primary fs-5" />
                                <span className="fw-bold text-dark text-xs">Phase 7: Past Papers</span>
                            </div>
                            <p className="text-secondary text-xs mb-0">
                                Question recurrence heatmaps and exam topic frequencies.
                            </p>
                        </div>
                    </div>

                    <div className="col-12 col-sm-6 col-lg-3">
                        <div className="p-3 rounded-3 bg-light border h-100">
                            <div className="d-flex align-items-center gap-2 mb-1.5">
                                <i className="bi bi-lightning-charge text-danger fs-5" />
                                <span className="fw-bold text-dark text-xs">Phase 8: Smart MCQs</span>
                            </div>
                            <p className="text-secondary text-xs mb-0">
                                AI-generated practice quizzes with instant answer keys.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
