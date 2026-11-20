import { DOCUMENT_STATUS_OPTIONS, DOCUMENT_TYPE_OPTIONS } from '../constants';

/** Search, type and status filters for the document list. */
export default function DocumentFilters({
    search,
    onSearchChange,
    documentType,
    onDocumentTypeChange,
    status,
    onStatusChange,
    hasFilters,
    onClear,
    total,
    isFetching,
}) {
    return (
        <div className="card border-0 shadow-sm rounded-4 bg-white p-3">
            <div className="row g-2 align-items-center">
                <div className="col-12 col-lg-5">
                    <div className="position-relative">
                        <i
                            className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary"
                            aria-hidden="true"
                            style={{ pointerEvents: 'none' }}
                        />
                        <input
                            type="search"
                            className="form-control ps-5 py-2 rounded-3 text-sm"
                            placeholder="Search by title..."
                            value={search}
                            onChange={(event) => onSearchChange(event.target.value)}
                            aria-label="Search documents by title"
                            maxLength={100}
                        />
                    </div>
                </div>

                <div className="col-6 col-lg-3">
                    <select
                        className="form-select py-2 rounded-3 text-sm"
                        value={documentType}
                        onChange={(event) => onDocumentTypeChange(event.target.value)}
                        aria-label="Filter by document type"
                    >
                        <option value="">All types</option>
                        {DOCUMENT_TYPE_OPTIONS.map((type) => (
                            <option key={type.value} value={type.value}>
                                {type.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="col-6 col-lg-2">
                    <select
                        className="form-select py-2 rounded-3 text-sm"
                        value={status}
                        onChange={(event) => onStatusChange(event.target.value)}
                        aria-label="Filter by status"
                    >
                        <option value="">All statuses</option>
                        {DOCUMENT_STATUS_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="col-12 col-lg-2 d-flex align-items-center justify-content-lg-end gap-2">
                    {isFetching && (
                        <span className="spinner-border spinner-border-sm text-secondary" role="status">
                            <span className="visually-hidden">Updating</span>
                        </span>
                    )}
                    {hasFilters ? (
                        <button type="button" className="btn btn-sm btn-ghost" onClick={onClear}>
                            <i className="bi bi-x-lg me-1" aria-hidden="true" />
                            Clear filters
                        </button>
                    ) : (
                        <span className="text-xs text-secondary">
                            {total} {total === 1 ? 'document' : 'documents'}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
