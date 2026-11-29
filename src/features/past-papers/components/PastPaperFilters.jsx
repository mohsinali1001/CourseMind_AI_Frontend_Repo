import { PREDICTED_DIFFICULTY_OPTIONS, REVIEW_STATUSES } from '../constants';

/**
 * Filter toolbar: search, review status, year, source document, predicted difficulty, clear filters.
 */
export default function PastPaperFilters({
    search,
    onSearchChange,
    reviewStatus,
    onReviewStatusChange,
    paperYear,
    onPaperYearChange,
    documentId,
    onDocumentIdChange,
    predictedDifficulty = '',
    onPredictedDifficultyChange,
    onClearFilters,
    documents = [],
    availableYears = [],
    totalCount = 0,
    page = 1,
    pageSize = 20,
}) {
    const hasActiveFilters = Boolean(
        search || reviewStatus || paperYear || documentId || predictedDifficulty
    );

    const activeFilterCount = [
        search,
        reviewStatus,
        paperYear,
        documentId,
        predictedDifficulty,
    ].filter(Boolean).length;

    const fromItem = totalCount > 0 ? (page - 1) * pageSize + 1 : 0;
    const toItem = Math.min(page * pageSize, totalCount);

    return (
        <div className="pp-card p-3">
            <div className="row g-2 align-items-center">
                {/* Search */}
                <div className="col-12 col-lg-3">
                    <div className="position-relative">
                        <i
                            className="bi bi-search position-absolute top-50 start-0 translate-middle-y ps-3 text-muted"
                            aria-hidden="true"
                            style={{ zIndex: 4, fontSize: '0.8125rem' }}
                        />
                        <input
                            type="search"
                            className="form-control form-control-sm ps-5 pe-4 rounded-3"
                            placeholder="Search question text or Q#…"
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            aria-label="Search questions"
                        />
                        {search && (
                            <button
                                type="button"
                                className="btn btn-link btn-sm position-absolute top-50 end-0 translate-middle-y pe-2.5 text-muted p-0"
                                onClick={() => onSearchChange('')}
                                aria-label="Clear search"
                            >
                                <i className="bi bi-x-circle-fill" style={{ fontSize: '0.8125rem' }} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Review status */}
                <div className="col-6 col-md-3 col-lg-2">
                    <select
                        className="form-select form-select-sm rounded-3"
                        value={reviewStatus}
                        onChange={(e) => onReviewStatusChange(e.target.value)}
                        aria-label="Filter by review status"
                    >
                        <option value="">All Statuses</option>
                        <option value={REVIEW_STATUSES.PENDING}>Pending</option>
                        <option value={REVIEW_STATUSES.REVIEWED}>Reviewed</option>
                        <option value={REVIEW_STATUSES.REJECTED}>Rejected</option>
                    </select>
                </div>

                {/* Paper Year */}
                <div className="col-6 col-md-3 col-lg-2">
                    <select
                        className="form-select form-select-sm rounded-3"
                        value={paperYear}
                        onChange={(e) => onPaperYearChange(e.target.value)}
                        aria-label="Filter by paper year"
                    >
                        <option value="">All Years</option>
                        {availableYears.map((year) => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Document */}
                <div className="col-12 col-md-3 col-lg-2">
                    <select
                        className="form-select form-select-sm rounded-3 text-truncate"
                        value={documentId}
                        onChange={(e) => onDocumentIdChange(e.target.value)}
                        aria-label="Filter by source document"
                    >
                        <option value="">All Past-Paper Documents</option>
                        {documents.map((doc) => (
                            <option key={doc.id} value={doc.id}>
                                {doc.title || doc.original_filename || 'Untitled document'}
                                {doc.academic_year ? ` (${doc.academic_year})` : ''}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Predicted Difficulty */}
                {onPredictedDifficultyChange && (
                    <div className="col-6 col-md-3 col-lg-2">
                        <select
                            className="form-select form-select-sm rounded-3"
                            value={predictedDifficulty}
                            onChange={(e) => onPredictedDifficultyChange(e.target.value)}
                            aria-label="Filter by predicted difficulty"
                        >
                            {PREDICTED_DIFFICULTY_OPTIONS.map((opt) => (
                                <option key={opt.value || 'all'} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {/* Clear filters */}
                {hasActiveFilters && (
                    <div className="col-auto">
                        <button
                            type="button"
                            className="btn btn-ghost btn-sm text-xs d-flex align-items-center gap-1 py-1.5 px-2 rounded-3"
                            onClick={onClearFilters}
                            title="Clear all filters"
                        >
                            <i className="bi bi-funnel-fill text-muted" aria-hidden="true" />
                            <span>Clear</span>
                            <span className="badge badge-soft-primary px-1.5 py-0.5 rounded-pill">
                                {activeFilterCount}
                            </span>
                        </button>
                    </div>
                )}
            </div>

            {/* Showing info */}
            <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top text-xs text-secondary">
                <span>
                    {hasActiveFilters ? (
                        <>
                            <span className="badge-soft-primary rounded-circle d-inline-block me-1" style={{ width: 6, height: 6 }} />
                            Filters active
                        </>
                    ) : (
                        'All questions'
                    )}
                </span>
                <span>
                    Showing {totalCount > 0 ? `${fromItem}–${toItem}` : 0} of {totalCount} question{totalCount !== 1 ? 's' : ''}
                </span>
            </div>
        </div>
    );
}
