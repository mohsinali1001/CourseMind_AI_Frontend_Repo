import PastPaperRow from './PastPaperRow';
import PastPaperCard from './PastPaperCard';

/**
 * Question table with responsive desktop/mobile layouts and server-side pagination controls.
 */
export default function PastPaperTable({
    courseId,
    questions = [],
    meta = {},
    documents = [],
    courseTopics = [],
    onPageChange,
    onViewDetail,
    onEdit,
    onDelete,
    onManageTopics,
    onClearFilters,
    hasActiveFilters,
    isFetching = false,
}) {
    const page = meta.page ?? 1;
    const totalPages = meta.total_pages ?? 1;
    const hasPrev = meta.has_prev ?? false;
    const hasNext = meta.has_next ?? false;

    if (questions.length === 0) {
        return (
            <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
                <div
                    className="badge-soft-neutral rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                    style={{ width: 56, height: 56 }}
                >
                    <i className="bi bi-funnel text-secondary fs-3" />
                </div>
                <h3 className="h6 fw-bold text-dark mb-1">No Matching Questions</h3>
                <p className="text-secondary text-sm mx-auto mb-3" style={{ maxWidth: '24rem' }}>
                    No past-paper questions match your active filters or search terms.
                </p>
                {hasActiveFilters && (
                    <div>
                        <button
                            type="button"
                            className="btn btn-white btn-sm px-3 py-1.5 shadow-sm"
                            onClick={onClearFilters}
                        >
                            <i className="bi bi-arrow-counterclockwise me-1" />
                            Clear Filters
                        </button>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className={`card border-0 shadow-sm rounded-4 bg-white overflow-hidden ${isFetching ? 'opacity-75' : ''}`}>
            {/* Desktop Table View (>= 992px) */}
            <div className="d-none d-lg-block table-responsive">
                <table className="table table-hover align-middle mb-0">
                    <thead className="bg-light border-bottom">
                        <tr className="text-secondary label-sm text-uppercase">
                            <th className="py-3 px-3" scope="col" style={{ width: 80 }}>Q#</th>
                            <th className="py-3 px-3" scope="col" style={{ minWidth: 280 }}>Question Text & Prompt</th>
                            <th className="py-3 px-3" scope="col" style={{ width: 100 }}>Type</th>
                            <th className="py-3 px-3" scope="col" style={{ width: 80 }}>Marks</th>
                            <th className="py-3 px-3" scope="col" style={{ width: 70 }}>Year</th>
                            <th className="py-3 px-3" scope="col" style={{ width: 120 }}>Status</th>
                            <th className="py-3 px-3" scope="col" style={{ minWidth: 200 }}>Mapped Topics</th>
                            <th className="py-3 px-3 text-end" scope="col" style={{ width: 140 }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {questions.map((question) => (
                            <PastPaperRow
                                key={question.id}
                                courseId={courseId}
                                question={question}
                                documents={documents}
                                courseTopics={courseTopics}
                                onViewDetail={onViewDetail}
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onManageTopics={onManageTopics}
                            />
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Cards View (< 992px) */}
            <div className="d-lg-none p-3">
                {questions.map((question) => (
                    <PastPaperCard
                        key={question.id}
                        courseId={courseId}
                        question={question}
                        documents={documents}
                        courseTopics={courseTopics}
                        onViewDetail={onViewDetail}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        onManageTopics={onManageTopics}
                    />
                ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="d-flex align-items-center justify-content-between p-3 border-top bg-light-subtle flex-wrap gap-2">
                    <span className="text-xs text-secondary">
                        Page <strong>{page}</strong> of <strong>{totalPages}</strong>
                    </span>

                    <div className="d-flex align-items-center gap-1.5">
                        <button
                            type="button"
                            className="btn btn-white btn-sm py-1 px-2.5 text-xs rounded-2"
                            onClick={() => onPageChange(page - 1)}
                            disabled={!hasPrev || isFetching}
                            aria-label="Previous page"
                        >
                            <i className="bi bi-chevron-left me-1" />
                            Prev
                        </button>

                        <button
                            type="button"
                            className="btn btn-white btn-sm py-1 px-2.5 text-xs rounded-2"
                            onClick={() => onPageChange(page + 1)}
                            disabled={!hasNext || isFetching}
                            aria-label="Next page"
                        >
                            Next
                            <i className="bi bi-chevron-right ms-1" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
