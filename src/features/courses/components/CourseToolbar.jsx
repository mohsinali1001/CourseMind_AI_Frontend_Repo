import Button from '@/components/ui/Button';

/**
 * CourseToolbar provides search input, sorting controls, view toggling,
 * and the primary action button to trigger Course Creation.
 */
export default function CourseToolbar({
    search = '',
    onSearchChange,
    onSearchClear,
    sortBy = 'created_at',
    order = 'desc',
    onSortChange,
    onAddCourse,
    viewMode = 'grid',
    onViewModeChange,
    totalCourses = 0,
}) {
    const sortValue = `${sortBy}:${order}`;

    const handleSortChange = (e) => {
        const [newSortBy, newOrder] = e.target.value.split(':');
        onSortChange?.(newSortBy, newOrder);
    };

    return (
        <div className="card border-0 shadow-sm rounded-4 bg-white p-3 mb-4">
            <div className="row g-2 align-items-center">
                {/* Search input with left icon & clear button */}
                <div className="col-12 col-md-5 col-lg-5">
                    <div className="position-relative">
                        <i
                            className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary"
                            aria-hidden="true"
                            style={{ pointerEvents: 'none' }}
                        />
                        <input
                            type="text"
                            className="form-control ps-5 pe-5 py-2 rounded-3 text-sm"
                            placeholder="Search courses by title or code..."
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

                {/* Sort selection & Total Count */}
                <div className="col-6 col-md-3 col-lg-3">
                    <div className="d-flex align-items-center gap-2">
                        <select
                            className="form-select py-2 rounded-3 text-sm"
                            value={sortValue}
                            onChange={handleSortChange}
                            aria-label="Sort courses by"
                        >
                            <option value="created_at:desc">Newest First</option>
                            <option value="created_at:asc">Oldest First</option>
                            <option value="updated_at:desc">Recently Updated</option>
                            <option value="title:asc">Title (A &rarr; Z)</option>
                            <option value="title:desc">Title (Z &rarr; A)</option>
                        </select>
                        {totalCourses > 0 && (
                            <span className="badge badge-soft-neutral text-xs px-2 py-1.5 rounded-pill d-none d-lg-inline-block text-nowrap">
                                {totalCourses} {totalCourses === 1 ? 'course' : 'courses'}
                            </span>
                        )}
                    </div>
                </div>

                {/* Grid / List switch & Add Course CTA */}
                <div className="col-6 col-md-4 col-lg-4 d-flex align-items-center justify-content-end gap-2">
                    {onViewModeChange && (
                        <div
                            className="btn-group btn-group-sm p-1 rounded-3 bg-light border d-none d-sm-inline-flex"
                            role="group"
                            aria-label="View layout toggle"
                        >
                            <button
                                type="button"
                                className={`btn btn-sm py-1 px-2.5 rounded-2 border-0 ${
                                    viewMode === 'grid'
                                        ? 'bg-white text-dark shadow-sm fw-semibold'
                                        : 'text-secondary'
                                }`}
                                onClick={() => onViewModeChange('grid')}
                                title="Grid view"
                                aria-label="Grid view"
                            >
                                <i className="bi bi-grid-fill" aria-hidden="true" />
                            </button>
                            <button
                                type="button"
                                className={`btn btn-sm py-1 px-2.5 rounded-2 border-0 ${
                                    viewMode === 'list'
                                        ? 'bg-white text-dark shadow-sm fw-semibold'
                                        : 'text-secondary'
                                }`}
                                onClick={() => onViewModeChange('list')}
                                title="List view"
                                aria-label="List view"
                            >
                                <i className="bi bi-list-ul" aria-hidden="true" />
                            </button>
                        </div>
                    )}

                    <Button
                        variant="gradient"
                        size="sm"
                        onClick={onAddCourse}
                        leftIcon={<i className="bi bi-plus-lg" aria-hidden="true" />}
                        className="px-3 py-2 rounded-3 shadow-sm text-nowrap flex-grow-1 flex-sm-grow-0"
                    >
                        <span>Add Course</span>
                    </Button>
                </div>
            </div>
        </div>
    );
}
