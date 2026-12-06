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
            <div className="pp-card p-5 text-center">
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
        <div className={`pp-card overflow-hidden ${isFetching ? 'opacity-75' : ''}`}>
            {/* Desktop Table View (>= 992px) */}
            <div className="d-none d-lg-block table-responsive">
                <table className="table table-hover align-middle pp-table">
                    <thead>
                        <tr>
                            <th scope="col" style={{ width: 76 }}>Q#</th>
                            <th scope="col" style={{ width: 250 }}>Question Text &amp; Prompt</th>
                            <th scope="col" style={{ width: 82 }}>Type</th>
                            <th scope="col" style={{ width: 68 }}>Marks</th>
                            <th scope="col" style={{ width: 60 }}>Year</th>
                            <th scope="col" style={{ width: 100 }}>Status</th>
                            <th scope="col" style={{ width: 196 }}>Predicted Difficulty</th>
                            <th scope="col" style={{ width: 220 }}>Mapped Topics</th>
                            <th scope="col" className="text-end" style={{ width: 248 }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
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
            <div className="d-lg-none pp-mobile-cards">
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
                <div className="d-flex align-items-center justify-content-between p-3 border-top bg-light flex-wrap gap-2">
                    <span className="text-secondary" style={{ fontSize: '0.8125rem' }}>
                        Page <strong>{page}</strong> of <strong>{totalPages}</strong>
                    </span>

                    <div className="d-flex align-items-center gap-2">
                        <button
                            type="button"
                            className="btn btn-white btn-sm py-1 px-3 rounded-2"
                            style={{ fontSize: '0.8125rem' }}
                            onClick={() => onPageChange(page - 1)}
                            disabled={!hasPrev || isFetching}
                            aria-label="Previous page"
                        >
                            <i className="bi bi-chevron-left me-1" />
                            Prev
                        </button>

                        <button
                            type="button"
                            className="btn btn-white btn-sm py-1 px-3 rounded-2"
                            style={{ fontSize: '0.8125rem' }}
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
