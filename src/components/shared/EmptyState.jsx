import Button from '@/components/ui/Button';

/**
 * Reusable empty state display for lists, search results, and workspaces.
 */
export default function EmptyState({
    icon = 'bi-inbox',
    iconVariant = 'primary',
    title = 'No items found',
    description = 'There are no items to display at this time.',
    action,
    actionLabel,
    onAction,
    actionIcon,
    className = '',
}) {
    return (
        <div
            className={`card border-0 shadow-sm rounded-4 p-5 bg-white text-center empty-state ${className}`.trim()}
        >
            <div
                className={`badge-soft-${iconVariant} rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3`}
                style={{ width: 64, height: 64 }}
            >
                {typeof icon === 'string' ? (
                    <i className={`bi ${icon} fs-2 text-${iconVariant}`} aria-hidden="true" />
                ) : (
                    icon
                )}
            </div>
            <h3 className="h5 fw-bold text-dark mb-2">{title}</h3>
            {description && (
                <p className="text-secondary text-sm mx-auto mb-4" style={{ maxWidth: '30rem' }}>
                    {description}
                </p>
            )}
            {action && <div className="mt-1">{action}</div>}
            {!action && actionLabel && onAction && (
                <div className="mt-1">
                    <Button
                        variant="gradient"
                        size="sm"
                        onClick={onAction}
                        leftIcon={actionIcon ? <i className={`bi ${actionIcon}`} /> : null}
                        className="px-4 py-2 rounded-3 shadow-sm"
                    >
                        {actionLabel}
                    </Button>
                </div>
            )}
        </div>
    );
}
