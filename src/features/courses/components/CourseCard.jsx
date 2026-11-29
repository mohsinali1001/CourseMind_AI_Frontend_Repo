import { Link } from 'react-router-dom';
import { Dropdown } from 'react-bootstrap';
import { formatRelativeTime, formatDate } from '@/utils/formatDate';
import { COURSE_TAB, ROUTES, coursePath } from '@/constants/routes';

/**
 * CourseCard - Visual card representation of an enrolled course (12px radius, zero vertical dead space).
 */
export default function CourseCard({
    course,
    onEdit,
    onDelete,
}) {
    const { id, title, course_code, semester, description, updated_at, created_at } = course;
    const detailUrl = `${ROUTES.COURSES}/${id}`;

    return (
        <div className="cm-course-card h-100 d-flex flex-column">
            <div className="p-4 d-flex flex-column flex-grow-1">
                {/* Header: Metadata Chips & Context Menu */}
                <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                    <div className="d-flex flex-wrap align-items-center gap-1.5">
                        <span className="cm-course-chip badge-soft-primary fw-semibold">
                            {course_code || 'General'}
                        </span>

                        {semester && (
                            <span className="cm-course-chip bg-light text-secondary border border-light-subtle">
                                <i className="bi bi-calendar3" aria-hidden="true" />
                                <span>{semester}</span>
                            </span>
                        )}

                        <span className="cm-course-chip bg-light text-secondary border border-light-subtle">
                            <i className="bi bi-clock-history text-primary" aria-hidden="true" />
                            <span>
                                {course.hours_per_day != null ? Number(course.hours_per_day) : 2} hrs/day
                            </span>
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
                                as={Link}
                                to={`${coursePath(id, COURSE_TAB.INSIGHTS)}?view=readiness`}
                                className="d-flex align-items-center gap-2 py-2 text-sm"
                            >
                                <i className="bi bi-speedometer2 text-primary" aria-hidden="true" />
                                <span>Readiness</span>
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

                {/* Description (no artificial min-height dead space) */}
                <p
                    className="text-secondary text-sm mb-0"
                    style={{
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: 1.5,
                    }}
                >
                    {description || 'No description provided for this course.'}
                </p>

                {/* Footer: Date & Quick Actions */}
                <div className="cm-course-footer mt-auto">
                    <span
                        className="cm-course-chip px-0 bg-transparent text-secondary"
                        title={`Created ${formatDate(created_at)}`}
                    >
                        <i className="bi bi-clock" aria-hidden="true" />
                        <span>
                            {updated_at
                                ? `Updated ${formatRelativeTime(updated_at)}`
                                : `Added ${formatDate(created_at)}`}
                        </span>
                    </span>

                    <div className="d-inline-flex align-items-center gap-1.5 flex-shrink-0">
                        <button
                            type="button"
                            className="btn btn-sm btn-ghost p-1.5 text-secondary"
                            onClick={() => onEdit?.(course)}
                            title="Edit course"
                            aria-label={`Edit ${title}`}
                        >
                            <i className="bi bi-pencil" aria-hidden="true" />
                        </button>
                        <Link
                            to={detailUrl}
                            className="btn btn-sm btn-light py-1 px-2.5 rounded-2 text-xs fw-semibold text-primary d-inline-flex align-items-center text-decoration-none"
                            style={{ gap: 6 }}
                        >
                            <span>Open</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
