import { Link } from 'react-router-dom';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { formatDate, formatRelativeTime } from '@/utils/formatDate';
import { ROUTES } from '@/constants/routes';

/**
 * CourseDashboardHeader - Academic header for the individual course workspace.
 * Features course identification, badges, timestamps, breadcrumbs, and CRUD actions.
 */
export default function CourseDashboardHeader({
    course,
    onEdit,
    onDelete,
}) {
    const { title, course_code, semester, created_at, updated_at } = course;

    return (
        <div className="course-dashboard-header mb-4">
            {/* Breadcrumb Navigation */}
            <nav aria-label="breadcrumb" className="mb-2">
                <ol className="breadcrumb mb-0 text-xs">
                    <li className="breadcrumb-item">
                        <Link to={ROUTES.DASHBOARD} className="text-secondary text-decoration-none hover-primary">
                            Dashboard
                        </Link>
                    </li>
                    <li className="breadcrumb-item">
                        <Link to={ROUTES.COURSES} className="text-secondary text-decoration-none hover-primary">
                            My Courses
                        </Link>
                    </li>
                    <li className="breadcrumb-item active text-dark fw-semibold" aria-current="page">
                        {course_code ? `${course_code} - ` : ''}{title}
                    </li>
                </ol>
            </nav>

            {/* Header Content & Actions */}
            <div className="d-flex flex-column flex-md-row md:align-items-center justify-content-between gap-3 pt-1">
                <div>
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                        {course_code ? (
                            <Badge variant="primary" soft className="fw-bold px-2.5 py-1">
                                <i className="bi bi-upc-scan me-1" aria-hidden="true" />
                                {course_code}
                            </Badge>
                        ) : (
                            <Badge variant="neutral" soft className="px-2.5 py-1">
                                General Course
                            </Badge>
                        )}

                        {semester && (
                            <Badge variant="violet" soft className="px-2.5 py-1">
                                <i className="bi bi-calendar3 me-1" aria-hidden="true" />
                                {semester}
                            </Badge>
                        )}

                        <span className="text-secondary text-xs ms-1">
                            <i className="bi bi-clock-history me-1" aria-hidden="true" />
                            {updated_at ? `Updated ${formatRelativeTime(updated_at)}` : `Created ${formatDate(created_at)}`}
                        </span>
                    </div>

                    <h1 className="h3 fw-bold text-dark mb-1 tracking-tight">
                        {title}
                    </h1>
                    <p className="text-secondary text-sm mb-0">
                        Central academic workspace for documents, syllabus topics, and exam preparation.
                    </p>
                </div>

                {/* Header Action Controls */}
                <div className="d-flex align-items-center gap-2 flex-shrink-0 align-self-start align-self-md-center">
                    <Button
                        variant="white"
                        size="sm"
                        onClick={onEdit}
                        leftIcon={<i className="bi bi-pencil" aria-hidden="true" />}
                        className="px-3 py-2 rounded-3 shadow-sm"
                        title="Edit course details"
                    >
                        Edit Course
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onDelete}
                        leftIcon={<i className="bi bi-trash3 text-danger" aria-hidden="true" />}
                        className="px-3 py-2 rounded-3 text-danger"
                        title="Delete course"
                    >
                        Delete
                    </Button>

                    <Link
                        to={ROUTES.COURSES}
                        className="btn btn-sm btn-white px-3 py-2 rounded-3 text-secondary shadow-sm text-decoration-none d-none d-sm-inline-flex align-items-center gap-1.5"
                        title="Return to My Courses"
                    >
                        <i className="bi bi-arrow-left" aria-hidden="true" />
                        <span>All Courses</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
