import { Link } from 'react-router-dom';
import { Dropdown } from 'react-bootstrap';
import Badge from '@/components/ui/Badge';
import { formatRelativeTime, formatDate } from '@/utils/formatDate';
import { ROUTES } from '@/constants/routes';

/**
 * CourseCard - Visual card representation of an enrolled course.
 * Shows code, semester, title, description, timestamps, and contextual actions.
 */
export default function CourseCard({
    course,
    onEdit,
    onDelete,
}) {
    const { id, title, course_code, semester, description, updated_at, created_at } = course;
    const detailUrl = `${ROUTES.COURSES}/${id}`;

    // Color theme variant based on first character of title or code for visual distinction
    const getVariant = (str = '') => {
        const variants = ['primary', 'violet', 'blue', 'pink'];
        const index = str.charCodeAt(0) % variants.length;
        return variants[index];
    };

    const variant = getVariant(course_code || title);

    return (
        <div className="card h-100 border border-light-subtle shadow-sm rounded-4 bg-white card-interactive d-flex flex-column">
            <div className="card-body p-4 d-flex flex-column">
                {/* Header: Badges & Context Menu */}
                <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                    <div className="d-flex flex-wrap align-items-center gap-1.5">
                        {course_code ? (
                            <Badge variant={variant} soft className="fw-semibold">
                                {course_code}
                            </Badge>
                        ) : (
                            <Badge variant="neutral" soft>
                                General
                            </Badge>
                        )}
                        {semester && (
                            <Badge variant="neutral" soft className="text-secondary">
                                <i className="bi bi-calendar3 me-1" aria-hidden="true" />
                                {semester}
                            </Badge>
                        )}
                        <span className="badge bg-light text-secondary border border-light-subtle rounded-pill text-2xs px-2 py-0.5">
                            <i className="bi bi-clock-history me-1 text-primary" aria-hidden="true" />
                            {course.hours_per_day != null ? Number(course.hours_per_day) : 2} hrs/day
                        </span>
                    </div>

                    <Dropdown align="end">
                        <Dropdown.Toggle
                            as="button"
                            className="btn btn-sm btn-ghost p-1.5 text-secondary border-0 rounded-circle"
                            aria-label={`Actions for course ${title}`}
                        >
                            <i className="bi bi-three-dots-vertical" aria-hidden="true" />
                        </Dropdown.Toggle>

                        <Dropdown.Menu className="border-0 shadow-lg rounded-3 py-1">
                            <Dropdown.Item
                                as={Link}
                                to={detailUrl}
                                className="d-flex align-items-center gap-2 py-2 text-sm"
                            >
                                <i className="bi bi-eye text-primary" aria-hidden="true" />
                                <span>View Course</span>
                            </Dropdown.Item>
                            <Dropdown.Item
                                onClick={() => onEdit?.(course)}
                                className="d-flex align-items-center gap-2 py-2 text-sm"
                            >
                                <i className="bi bi-pencil-square text-secondary" aria-hidden="true" />
                                <span>Edit Course</span>
                            </Dropdown.Item>
                            <Dropdown.Divider />
                            <Dropdown.Item
                                onClick={() => onDelete?.(course)}
                                className="d-flex align-items-center gap-2 py-2 text-sm text-danger"
                            >
                                <i className="bi bi-trash3 text-danger" aria-hidden="true" />
                                <span>Delete Course</span>
                            </Dropdown.Item>
                        </Dropdown.Menu>
                    </Dropdown>
                </div>

                {/* Title */}
                <h3 className="h5 fw-bold text-dark mb-2">
                    <Link
                        to={detailUrl}
                        className="text-dark text-decoration-none hover-primary text-truncate-2 d-inline-block"
                        title={title}
                    >
                        {title}
                    </Link>
                </h3>

                {/* Description */}
                <p
                    className="text-secondary text-sm mb-4 flex-grow-1"
                    style={{
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: 1.5,
                        minHeight: '4.5em',
                    }}
                >
                    {description || 'No description provided for this course.'}
                </p>

                {/* Footer: Date & Quick Actions */}
                <div className="pt-3 border-top d-flex align-items-center justify-content-between text-xs text-secondary mt-auto">
                    <span title={`Created ${formatDate(created_at)}`}>
                        <i className="bi bi-clock me-1" aria-hidden="true" />
                        {updated_at ? `Updated ${formatRelativeTime(updated_at)}` : `Added ${formatDate(created_at)}`}
                    </span>

                    <div className="d-flex align-items-center gap-1">
                        <button
                            type="button"
                            className="btn btn-sm btn-ghost p-1 text-secondary"
                            onClick={() => onEdit?.(course)}
                            title="Edit course"
                            aria-label={`Edit ${title}`}
                        >
                            <i className="bi bi-pencil" aria-hidden="true" />
                        </button>
                        <Link
                            to={detailUrl}
                            className="btn btn-sm btn-light py-1 px-2.5 rounded-2 text-xs fw-semibold text-primary"
                        >
                            Open &rarr;
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
