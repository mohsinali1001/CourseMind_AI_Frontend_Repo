/**
 * Reusable loading spinner primitive for CourseMind AI.
 * Supports size variants, optional text label, and centered layout.
 */
export default function Loader({
    size = 'md',
    variant = 'primary',
    text,
    centered = false,
    className = '',
    ...props
}) {
    const sizeMap = {
        sm: 'spinner-border-sm',
        md: '',
        lg: 'spinner-border-lg',
    };

    const spinnerClass = `spinner-border text-${variant} ${sizeMap[size] || ''}`.trim();

    const content = (
        <div
            className={`d-inline-flex align-items-center gap-2 ${className}`.trim()}
            role="status"
            aria-live="polite"
            {...props}
        >
            <span className={spinnerClass} aria-hidden="true" />
            {text && <span className="text-secondary text-sm">{text}</span>}
            <span className="visually-hidden">{text || 'Loading...'}</span>
        </div>
    );

    if (centered) {
        return (
            <div className="d-flex align-items-center justify-content-center p-5 w-100">
                {content}
            </div>
        );
    }

    return content;
}
