import { forwardRef } from 'react';

/**
 * Reusable Button component styled with CourseMind AI tokens.
 * Supports: 'gradient' | 'primary' | 'white' | 'ghost' | 'danger' | 'outline-primary'
 */
export const Button = forwardRef(function Button(
    {
        type = 'button',
        variant = 'primary',
        size,
        isLoading = false,
        loadingText,
        disabled = false,
        className = '',
        children,
        leftIcon,
        rightIcon,
        ...props
    },
    ref
) {
    const variantClass =
        variant === 'gradient'
            ? 'btn-gradient'
            : variant === 'white'
            ? 'btn-white'
            : variant === 'ghost'
            ? 'btn-ghost'
            : `btn-${variant}`;

    const sizeClass = size ? `btn-${size}` : '';

    return (
        <button
            ref={ref}
            type={type}
            disabled={disabled || isLoading}
            className={`btn ${variantClass} ${sizeClass} ${className}`.trim()}
            {...props}
        >
            {isLoading ? (
                <span className="d-inline-flex align-items-center justify-content-center gap-2">
                    <span
                        className="spinner-border spinner-border-sm"
                        role="status"
                        aria-hidden="true"
                    />
                    <span>{loadingText || children}</span>
                </span>
            ) : (
                <span className="d-inline-flex align-items-center justify-content-center gap-2">
                    {leftIcon && <span className="btn-icon-left">{leftIcon}</span>}
                    <span>{children}</span>
                    {rightIcon && <span className="btn-icon-right">{rightIcon}</span>}
                </span>
            )}
        </button>
    );
});

export default Button;
