/**
 * Accessible pagination component integrated with backend pagination metadata.
 */
export default function Pagination({
    page = 1,
    totalPages = 1,
    total = 0,
    limit = 10,
    hasNext = false,
    hasPrev = false,
    onPageChange,
    className = '',
}) {
    if (totalPages <= 1 && total <= limit) {
        return null;
    }

    const startItem = Math.min((page - 1) * limit + 1, total);
    const endItem = Math.min(page * limit, total);

    // Calculate visible page range (up to 5 pages shown)
    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;

        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i += 1) {
                pages.push(i);
            }
        } else {
            let start = Math.max(1, page - 2);
            let end = Math.min(totalPages, page + 2);

            if (page <= 3) {
                end = maxVisible;
            } else if (page >= totalPages - 2) {
                start = totalPages - maxVisible + 1;
            }

            for (let i = start; i <= end; i += 1) {
                pages.push(i);
            }
        }
        return pages;
    };

    const pages = getPageNumbers();

    return (
        <nav
            aria-label="Pagination navigation"
            className={`d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3 pt-3 pb-2 ${className}`.trim()}
        >
            <div className="text-secondary text-sm">
                Showing <span className="fw-semibold text-dark">{startItem}</span> to{' '}
                <span className="fw-semibold text-dark">{endItem}</span> of{' '}
                <span className="fw-semibold text-dark">{total}</span> items
            </div>

            <ul className="pagination pagination-sm mb-0 gap-1 align-items-center">
                <li className={`page-item ${!hasPrev || page <= 1 ? 'disabled' : ''}`}>
                    <button
                        type="button"
                        className="page-link rounded-3 px-2.5 py-1.5 border-0 text-secondary"
                        onClick={() => onPageChange(page - 1)}
                        disabled={!hasPrev || page <= 1}
                        aria-label="Previous page"
                    >
                        <i className="bi bi-chevron-left" aria-hidden="true" />
                    </button>
                </li>

                {pages[0] > 1 && (
                    <>
                        <li className="page-item">
                            <button
                                type="button"
                                className="page-link rounded-3 px-2.5 py-1.5 border-0 text-secondary"
                                onClick={() => onPageChange(1)}
                            >
                                1
                            </button>
                        </li>
                        {pages[0] > 2 && (
                            <li className="page-item disabled">
                                <span className="page-link border-0 text-muted px-1">&hellip;</span>
                            </li>
                        )}
                    </>
                )}

                {pages.map((p) => {
                    const isActive = p === page;
                    return (
                        <li key={p} className={`page-item ${isActive ? 'active' : ''}`}>
                            <button
                                type="button"
                                className={`page-link rounded-3 px-3 py-1.5 fw-semibold ${
                                    isActive
                                        ? 'bg-primary text-white border-primary shadow-sm'
                                        : 'border-0 text-secondary'
                                }`}
                                onClick={() => onPageChange(p)}
                                aria-current={isActive ? 'page' : undefined}
                            >
                                {p}
                            </button>
                        </li>
                    );
                })}

                {pages[pages.length - 1] < totalPages && (
                    <>
                        {pages[pages.length - 1] < totalPages - 1 && (
                            <li className="page-item disabled">
                                <span className="page-link border-0 text-muted px-1">&hellip;</span>
                            </li>
                        )}
                        <li className="page-item">
                            <button
                                type="button"
                                className="page-link rounded-3 px-2.5 py-1.5 border-0 text-secondary"
                                onClick={() => onPageChange(totalPages)}
                            >
                                {totalPages}
                            </button>
                        </li>
                    </>
                )}

                <li className={`page-item ${!hasNext || page >= totalPages ? 'disabled' : ''}`}>
                    <button
                        type="button"
                        className="page-link rounded-3 px-2.5 py-1.5 border-0 text-secondary"
                        onClick={() => onPageChange(page + 1)}
                        disabled={!hasNext || page >= totalPages}
                        aria-label="Next page"
                    >
                        <i className="bi bi-chevron-right" aria-hidden="true" />
                    </button>
                </li>
            </ul>
        </nav>
    );
}
