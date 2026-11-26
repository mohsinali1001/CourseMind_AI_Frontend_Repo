import { Link } from 'react-router-dom';
import Badge from '@/components/ui/Badge';
import ExamCountdownCard from './ExamCountdownCard';
import { formatDate, formatRelativeTime } from '@/utils/formatDate';
import { ROUTES } from '@/constants/routes';

/**
 * CourseWorkspaceHeader - Hero card at the top of every course tab.
 * Shows the course identity, a short description, the exam countdown and the main actions.
 */
export default function CourseWorkspaceHeader({ course, onEdit, onDelete }) {
    const { title, course_code, semester, description, exam_date, days_to_exam, created_at, updated_at } =
        course;

    return (
        <header className="workspace-hero mb-4">
            <nav aria-label="Breadcrumb" className="mb-3">
                <ol className="breadcrumb mb-0 text-xs">
                    <li className="breadcrumb-item">
                        <Link to={ROUTES.DASHBOARD} className="text-secondary">
                            Dashboard
                        </Link>
                    </li>
                    <li className="breadcrumb-item">
                        <Link to={ROUTES.COURSES} className="text-secondary">
                            My Courses
                        </Link>
                    </li>
                    <li className="breadcrumb-item active text-dark fw-semibold" aria-current="page">
                        {course_code ? `${course_code} - ` : ''}
                        {title}
                    </li>
                </ol>
            </nav>

            <div className="row g-4 align-items-start">
                <div className="col-12 col-lg-8">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                        {course_code ? (
                            <Badge variant="primary" soft className="fw-bold">
                                <i className="bi bi-upc-scan me-1" aria-hidden="true" />
                                {course_code}
                            </Badge>
                        ) : (
                            <Badge variant="neutral" soft>
                                General course
                            </Badge>
                        )}

                        {semester && (
                            <Badge variant="violet" soft>
                                <i className="bi bi-calendar3 me-1" aria-hidden="true" />
                                {semester}
                            </Badge>
                        )}

                        <span className="text-secondary text-xs">
                            <i className="bi bi-clock-history me-1" aria-hidden="true" />
                            {updated_at
                                ? `Updated ${formatRelativeTime(updated_at)}`
                                : `Created ${formatDate(created_at)}`}
                        </span>
                    </div>

                    <h1 className="workspace-hero__title mb-2">{title}</h1>

                    {description?.trim() ? (
                        <p className="text-secondary mb-0 line-clamp-3" style={{ whiteSpace: 'pre-wrap' }}>
                            {description}
                        </p>
                    ) : (
                        <p className="text-secondary mb-0">
                            No description yet.{' '}
                            <button type="button" className="btn btn-link p-0 align-baseline" onClick={onEdit}>
                                Add one
                            </button>{' '}
                            so you remember what this course covers.
                        </p>
                    )}

                    <div className="d-flex flex-wrap align-items-center gap-2 mt-4">
                        <button
                            type="button"
                            className="workspace-hero__action-btn workspace-hero__action-btn--edit"
                            onClick={onEdit}
                        >
                            <i className="bi bi-pencil" aria-hidden="true" />
                            <span>Edit course</span>
                        </button>
                        <button
                            type="button"
                            className="workspace-hero__action-btn workspace-hero__action-btn--delete"
                            onClick={onDelete}
                        >
                            <i className="bi bi-trash3" aria-hidden="true" />
                            <span>Delete</span>
                        </button>
                    </div>
                </div>

                <div className="col-12 col-lg-4">
                    <ExamCountdownCard
                        examDate={exam_date}
                        daysToExam={days_to_exam}
                        hoursPerDay={course.hours_per_day}
                        onEdit={onEdit}
                    />
                </div>
            </div>
        </header>
    );
}
