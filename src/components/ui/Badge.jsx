/**
 * Reusable Badge primitive supporting soft pastel CourseMind variants.
 */
export default function Badge({
    children,
    variant = 'primary',
    soft = true,
    pill = true,
    className = '',
    icon,
    ...props
}) {
    const baseClass = soft ? `badge-soft-${variant}` : `bg-${variant} text-white`;
    const pillClass = pill ? 'rounded-pill' : 'rounded-2';

    return (
        <span
            className={`badge ${baseClass} ${pillClass} d-inline-flex align-items-center gap-1 text-xs px-2.5 py-1 ${className}`.trim()}
            {...props}
        >
            {icon && <span className="badge-icon me-0.5">{icon}</span>}
            <span>{children}</span>
        </span>
    );
}
