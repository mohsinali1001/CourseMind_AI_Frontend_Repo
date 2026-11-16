import { Link } from 'react-router-dom';

/**
 * Standard page header with breadcrumb hierarchy, heading, description,
 * and contextual action buttons.
 */
export default function PageHeader({
    title,
    description,
    breadcrumbs = [],
    actions,
    className = '',
}) {
    return (
        <header className={`page-header mb-4 ${className}`.trim()}>
            {/* Breadcrumb Navigation */}
            {breadcrumbs.length > 0 && (
                <nav aria-label="Breadcrumb" className="mb-2">
                    <ol className="breadcrumb mb-0 text-xs">
                        {breadcrumbs.map((crumb, index) => {
                            const isLast = index === breadcrumbs.length - 1;
                            return (
                                <li
                                    key={crumb.label || index}
                                    className={`breadcrumb-item ${isLast ? 'active' : ''}`}
                                    aria-current={isLast ? 'page' : undefined}
                                >
                                    {!isLast && crumb.to ? (
                                        <Link
                                            to={crumb.to}
                                            className="text-secondary text-decoration-none hover:text-primary"
                                        >
                                            {crumb.label}
                                        </Link>
                                    ) : (
                                        <span className={isLast ? 'text-dark fw-semibold' : 'text-secondary'}>
                                            {crumb.label || crumb}
                                        </span>
                                    )}
                                </li>
                            );
                        })}
                    </ol>
                </nav>
            )}

            {/* Title and Contextual Actions */}
            <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
                <div>
                    <h1 className="h3 fw-bold text-dark tracking-tight mb-1">{title}</h1>
                    {description && <p className="text-secondary text-sm mb-0">{description}</p>}
                </div>

                {actions && <div className="d-flex align-items-center gap-2 flex-shrink-0">{actions}</div>}
            </div>
        </header>
    );
}
