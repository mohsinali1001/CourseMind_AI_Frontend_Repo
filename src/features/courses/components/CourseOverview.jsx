import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import ReadinessOverviewCard from '@/features/ml/components/ReadinessOverviewCard';
import { formatDate, formatRelativeTime } from '@/utils/formatDate';
import { formatExamDate } from '@/utils/examDate';

/**
 * CourseOverview - Full description, course details, and readiness overview card for the overview tab.
 * Internal ids are deliberately not shown.
 */
export default function CourseOverview({ course, onEdit }) {
    const { id, course_code, semester, description, exam_date, created_at, updated_at } = course;

    return (
        <div className="d-flex flex-column gap-4">
            <div className="row g-4">
                <div className="col-12 col-lg-8">
                    <section className="card border-0 shadow-sm rounded-4 bg-white p-4 h-100">
                        <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                            <h2 className="h6 fw-bold text-dark mb-0">About this course</h2>
                            <Button
                                variant="white"
                                size="sm"
                                onClick={onEdit}
                                leftIcon={<i className="bi bi-pencil" aria-hidden="true" />}
                            >
                                Edit
                            </Button>
                        </div>

                        {description?.trim() ? (
                            <p className="text-secondary text-sm lh-lg mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                                {description}
                            </p>
                        ) : (
                            <div className="p-4 rounded-3 bg-light border text-center">
                                <p className="mb-1 text-sm text-dark fw-semibold">No description yet</p>
                                <p className="text-xs text-secondary mb-3">
                                    Add objectives, grading and exam topics so you know what to focus on.
                                </p>
                                <Button variant="white" size="sm" onClick={onEdit}>
                                    Add description
                                </Button>
                            </div>
                        )}
                    </section>
                </div>

                <div className="col-12 col-lg-4">
                    <section className="card border-0 shadow-sm rounded-4 bg-white p-4 h-100">
                        <h2 className="h6 fw-bold text-dark mb-3">Course details</h2>

                        <dl className="course-details mb-0">
                            <div>
                                <dt>Course code</dt>
                                <dd>
                                    {course_code ? (
                                        <Badge variant="primary" soft>
                                            {course_code}
                                        </Badge>
                                    ) : (
                                        'Not set'
                                    )}
                                </dd>
                            </div>
                            <div>
                                <dt>Semester</dt>
                                <dd>{semester || 'Not set'}</dd>
                            </div>
                            <div>
                                <dt>Exam date</dt>
                                <dd>{exam_date ? formatExamDate(exam_date) : 'Not set'}</dd>
                            </div>
                            <div>
                                <dt>Daily study time</dt>
                                <dd>
                                    <span className="fw-semibold text-dark">
                                        {course.hours_per_day != null ? `${Number(course.hours_per_day)} hrs/day` : '2 hrs/day'}
                                    </span>
                                </dd>
                            </div>
                            <div>
                                <dt>Created</dt>
                                <dd>{formatDate(created_at)}</dd>
                            </div>
                            <div>
                                <dt>Last updated</dt>
                                <dd>{updated_at ? formatRelativeTime(updated_at) : 'Never'}</dd>
                            </div>
                        </dl>

                        <p className="text-xs text-muted mt-3 mb-0">
                            <i className="bi bi-lock me-1" aria-hidden="true" />
                            Private workspace visible only to you.
                        </p>
                    </section>
                </div>
            </div>

            {id ? <ReadinessOverviewCard courseId={id} /> : null}
        </div>
    );
}
