import Badge from '@/components/ui/Badge';
import Pagination from '@/components/shared/Pagination';
import EmptyState from '@/components/shared/EmptyState';
import { getInitials } from '@/utils/getInitials';
import { formatDate } from '@/utils/formatDate';

/**
 * CoursesTable - Read-only administrative course inventory table displaying course records
 * and attached owner profiles without student workspace links.
 */
export default function CoursesTable({
    courses = [],
    meta,
    isLoading = false,
    search = '',
    onSearchChange,
    onSearchClear,
    onPageChange,
}) {
    return (
        <div className="admin-table-card">
            {/* Table Toolbar */}
            <div className="p-3 p-md-4 border-bottom d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
                <div className="d-flex align-items-center gap-2">
                    <h3 className="h6 fw-bold text-dark mb-0">Platform Course Inventory</h3>
                    {meta?.total !== undefined && (
                        <span className="badge badge-soft-neutral text-xs px-2.5 py-1 rounded-pill">
                            {meta.total} {meta.total === 1 ? 'course' : 'courses'}
                        </span>
                    )}
                </div>

                <div className="position-relative admin-table-search">
                    <i
                        className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary"
                        aria-hidden="true"
                        style={{ pointerEvents: 'none' }}
                    />
                    <input
                        type="text"
                        className="form-control ps-5 pe-5 py-2 rounded-3 text-sm"
                        placeholder="Search courses by code or title..."
                        value={search}
                        onChange={(e) => onSearchChange?.(e.target.value)}
                        aria-label="Search courses"
                    />
                    {search && (
                        <button
                            type="button"
                            className="btn btn-sm btn-link position-absolute top-50 end-0 translate-middle-y me-2 text-secondary p-0"
                            onClick={onSearchClear}
                            aria-label="Clear search"
                            style={{ textDecoration: 'none' }}
                        >
                            <i className="bi bi-x-circle-fill" aria-hidden="true" />
                        </button>
                    )}
                </div>
            </div>

            {/* Table or Empty State */}
            {isLoading ? (
                <div className="p-4" aria-busy="true" aria-label="Loading course inventory">
                    <div className="placeholder-glow d-flex flex-column gap-3">
                        {[0, 1, 2, 3, 4].map((i) => (
                            <div key={i} className="d-flex align-items-center justify-content-between p-2">
                                <div className="d-flex align-items-center gap-2 col-4">
                                    <span className="placeholder rounded" style={{ width: 50, height: 24 }} />
                                    <span className="placeholder rounded col-8" style={{ height: 16 }} />
                                </div>
                                <span className="placeholder rounded col-2" style={{ height: 16 }} />
                                <span className="placeholder rounded col-3" style={{ height: 16 }} />
                            </div>
                        ))}
                    </div>
                </div>
            ) : courses.length === 0 ? (
                <div className="p-4">
                    <EmptyState
                        icon="bi-journal-x"
                        iconVariant="neutral"
                        title={search ? 'No courses matching search' : 'No courses created yet'}
                        description={
                            search
                                ? `No courses matched "${search}". Try searching another course code or name.`
                                : 'No courses have been published by students or faculty on the platform yet.'
                        }
                        actionLabel={search ? 'Clear Search' : undefined}
                        onAction={search ? onSearchClear : undefined}
                    />
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light text-secondary text-xs text-uppercase font-semibold tracking-wider">
                            <tr>
                                <th className="ps-4 py-3">Course Code & Title</th>
                                <th className="py-3">Semester</th>
                                <th className="py-3 text-center">Documents</th>
                                <th className="py-3 text-center">Topics</th>
                                <th className="py-3">Course Owner</th>
                                <th className="pe-4 py-3">Created Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y text-sm">
                            {courses.map((course) => {
                                const owner = course.owner;
                                const documentsCount = Number(course.documents_count ?? 0);
                                const topicsCount = Number(course.topics_count ?? 0);

                                return (
                                    <tr key={course.id}>
                                        <td className="ps-4 py-3">
                                            <div className="d-flex align-items-center gap-2">
                                                {course.course_code ? (
                                                    <Badge variant="primary" soft className="fw-semibold">
                                                        {course.course_code}
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="neutral" soft>
                                                        General
                                                    </Badge>
                                                )}
                                                <span
                                                    className="fw-semibold text-dark text-truncate d-inline-block"
                                                    style={{ maxWidth: 260 }}
                                                    title={course.title}
                                                >
                                                    {course.title}
                                                </span>
                                            </div>
                                            {course.description && (
                                                <p className="text-secondary text-xs mb-0 mt-1 text-truncate" style={{ maxWidth: 360 }}>
                                                    {course.description}
                                                </p>
                                            )}
                                        </td>
                                        <td className="py-3 text-secondary text-xs">
                                            {course.semester ? (
                                                <span className="badge badge-soft-neutral text-xs">
                                                    {course.semester}
                                                </span>
                                            ) : (
                                                <span className="text-muted">Not specified</span>
                                            )}
                                        </td>
                                        <td className="py-3 text-center">
                                            <span className="badge badge-soft-neutral text-xs tabular-nums">
                                                {documentsCount}
                                            </span>
                                        </td>
                                        <td className="py-3 text-center">
                                            <span className="badge badge-soft-neutral text-xs tabular-nums">
                                                {topicsCount}
                                            </span>
                                        </td>
                                        <td className="py-3">
                                            {owner ? (
                                                <div className="d-flex align-items-center gap-2">
                                                    <div
                                                        className="avatar-circle flex-shrink-0 d-flex align-items-center justify-content-center fw-bold text-white text-xs rounded-circle"
                                                        style={{
                                                            width: 28,
                                                            height: 28,
                                                            background: 'linear-gradient(135deg, #0077fe, #6366f1)',
                                                        }}
                                                    >
                                                        {getInitials(owner.full_name)}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <span className="fw-medium text-dark text-xs d-block text-truncate" style={{ maxWidth: 160 }}>
                                                            {owner.full_name}
                                                        </span>
                                                        <span
                                                            className="text-muted text-xs text-truncate d-block"
                                                            style={{ maxWidth: 180 }}
                                                            title={owner.email || owner.role || undefined}
                                                        >
                                                            {owner.email || owner.role || 'Student'}
                                                        </span>
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="text-muted font-monospace text-xs text-truncate d-block" style={{ maxWidth: 120 }}>
                                                    {course.user_id}
                                                </span>
                                            )}
                                        </td>
                                        <td className="pe-4 py-3 text-secondary text-xs">
                                            {formatDate(course.created_at)}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pagination */}
            {meta && (
                <div className="px-4 py-3 border-top bg-light-subtle">
                    <Pagination
                        page={meta.page}
                        totalPages={meta.total_pages}
                        total={meta.total}
                        limit={meta.limit}
                        hasNext={meta.has_next}
                        hasPrev={meta.has_prev}
                        onPageChange={onPageChange}
                    />
                </div>
            )}
        </div>
    );
}
