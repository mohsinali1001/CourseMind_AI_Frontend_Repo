import { Link } from 'react-router-dom';
import Badge from '@/components/ui/Badge';
import { formatDate, formatRelativeTime } from '@/utils/formatDate';
import { ROUTES } from '@/constants/routes';

/**
 * CourseRow - Alternate horizontal list view row for a course item.
 */
export default function CourseRow({
    course,
    onEdit,
    onDelete,
}) {
    const { id, title, course_code, semester, description, updated_at, created_at } = course;
    const detailUrl = `${ROUTES.COURSES}/${id}`;

    return (
        <div className="card border border-light-subtle shadow-sm rounded-3 bg-white p-3 mb-2 card-interactive">
            <div className="row align-items-center g-3">
                {/* Code badge & Title */}
                <div className="col-12 col-md-5">
                    <div className="d-flex align-items-center gap-2">
                        {course_code ? (
                            <Badge variant="primary" soft className="fw-semibold text-nowrap">
                                {course_code}
                            </Badge>
                        ) : (
                            <Badge variant="neutral" soft className="text-nowrap">
                                General
                            </Badge>
                        )}
                        <Link
                            to={detailUrl}
                            className="text-dark fw-bold text-decoration-none text-truncate"
                            title={title}
                        >
                            {title}
                        </Link>
                    </div>
                    {description && (
                        <p className="text-secondary text-xs mb-0 mt-1 text-truncate">
                            {description}
                        </p>
                    )}
                </div>

                {/* Semester & Pacing */}
                <div className="col-6 col-md-3">
                    <div className="d-flex flex-column gap-0.5">
                        <span className="text-secondary text-xs">
                            <i className="bi bi-calendar3 me-1 text-muted" aria-hidden="true" />
                            {semester || 'No semester specified'}
                        </span>
                        <span className="text-muted text-2xs">
                            <i className="bi bi-clock-history me-1 text-primary" aria-hidden="true" />
                            {course.hours_per_day != null ? Number(course.hours_per_day) : 2} hrs/day
                        </span>
                    </div>
                </div>

                {/* Updated timestamp */}
                <div className="col-6 col-md-2 text-md-end">
                    <span className="text-secondary text-xs" title={`Created: ${formatDate(created_at)}`}>
                        {updated_at ? formatRelativeTime(updated_at) : formatDate(created_at)}
                    </span>
                </div>

                {/* Actions */}
                <div className="col-12 col-md-2 d-flex align-items-center justify-content-end gap-1">
                    <Link
                        to={detailUrl}
                        className="btn btn-sm btn-ghost p-1.5 text-secondary"
                        title="View Course"
                        aria-label={`View ${title}`}
                    >
                        <i className="bi bi-eye" aria-hidden="true" />
                    </Link>
                    <button
                        type="button"
                        className="btn btn-sm btn-ghost p-1.5 text-secondary"
                        onClick={() => onEdit?.(course)}
                        title="Edit Course"
                        aria-label={`Edit ${title}`}
                    >
                        <i className="bi bi-pencil" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className="btn btn-sm btn-ghost p-1.5 text-danger"
                        onClick={() => onDelete?.(course)}
                        title="Delete Course"
                        aria-label={`Delete ${title}`}
                    >
                        <i className="bi bi-trash3" aria-hidden="true" />
                    </button>
                </div>
            </div>
        </div>
    );
}
