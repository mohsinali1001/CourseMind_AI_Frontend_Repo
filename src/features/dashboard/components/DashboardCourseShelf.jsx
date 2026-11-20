import { Link } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import CourseCard from '@/features/courses/components/CourseCard';
import { ROUTES } from '@/constants/routes';

/**
 * DashboardCourseShelf - Polished student course workspace grid.
 */
export default function DashboardCourseShelf({
    courses = [],
    isLoading = false,
    onCreateCourse,
    onEditCourse,
    onDeleteCourse,
}) {
    const displayedCourses = courses.slice(0, 4);

    return (
        <div className="dashboard-course-shelf mb-4">
            {/* Section Header */}
            <div className="d-flex align-items-center justify-content-between mb-3.5 pb-2 border-bottom border-light-subtle flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                    <div
                        className="rounded-3 d-flex align-items-center justify-content-center text-primary flex-shrink-0"
                        style={{ width: 36, height: 36, background: 'rgba(99, 102, 241, 0.1)' }}
                        aria-hidden="true"
                    >
                        <i className="bi bi-collection fs-5" />
                    </div>
                    <div>
                        <h2 className="h6 fw-bold text-dark mb-0">My Course Workspaces</h2>
                        <span className="text-secondary text-2xs">
                            Active lecture decks, practice banks, and AI chat sessions
                        </span>
                    </div>
                </div>

                {courses.length > 0 && (
                    <Link
                        to={ROUTES.COURSES}
                        className="text-primary text-xs text-decoration-none fw-semibold hover-primary d-inline-flex align-items-center gap-1"
                    >
                        <span>View All Courses ({courses.length})</span>
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                    </Link>
                )}
            </div>

            {/* Courses Grid or Empty State */}
            {isLoading ? (
                <div className="row g-3 g-md-4" aria-busy="true" aria-label="Loading courses">
                    {[0, 1].map((i) => (
                        <div key={i} className="col-12 col-md-6">
                            <div className="card h-100 border border-light-subtle shadow-2xs rounded-4 bg-white p-4 placeholder-glow">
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
            ) : displayedCourses.length === 0 ? (
                <div className="card border border-light-subtle rounded-4 p-4 p-md-5 bg-white shadow-2xs">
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
                <div className="row g-3 g-md-4">
                    {displayedCourses.map((course) => (
                        <div key={course.id} className="col-12 col-md-6">
                            <CourseCard
                                course={course}
                                onEdit={onEditCourse}
                                onDelete={onDeleteCourse}
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
