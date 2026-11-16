import { forwardRef } from 'react';

/**
 * Reusable Card component styled with CourseMind AI tokens.
 * Supports interactive hover effects, border options, and compound parts.
 */
export const Card = forwardRef(function Card(
    {
        interactive = false,
        borderless = false,
        className = '',
        children,
        ...props
    },
    ref
) {
    const classes = [
        'card',
        borderless ? 'border-0' : '',
        interactive ? 'card-interactive' : '',
        'rounded-4',
        'bg-white',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div ref={ref} className={classes} {...props}>
            {children}
        </div>
    );
});

Card.Header = function CardHeader({ className = '', children, ...props }) {
    return (
        <div className={`card-header bg-transparent border-0 pt-4 px-4 pb-2 ${className}`.trim()} {...props}>
            {children}
        </div>
    );
};

Card.Body = function CardBody({ className = '', children, ...props }) {
    return (
        <div className={`card-body p-4 ${className}`.trim()} {...props}>
            {children}
        </div>
    );
};

Card.Footer = function CardFooter({ className = '', children, ...props }) {
    return (
        <div
            className={`card-footer bg-transparent border-top-0 px-4 pb-4 pt-2 ${className}`.trim()}
            {...props}
        >
            {children}
        </div>
    );
};

export default Card;
