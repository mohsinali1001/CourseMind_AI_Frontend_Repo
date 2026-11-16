import { forwardRef } from 'react';

/**
 * Accessible form input supporting labels, left icons, right elements,
 * helper text, and validation error states.
 */
export const Input = forwardRef(function Input(
    {
        label,
        error,
        helperText,
        id,
        type = 'text',
        className = '',
        inputClassName = '',
        leftIcon,
        rightElement,
        required,
        disabled,
        ...props
    },
    ref
) {
    const inputId = id || props.name;

    return (
        <div className={`form-group ${className}`.trim()}>
            {label && (
                <label
                    htmlFor={inputId}
                    className="form-label d-flex align-items-center justify-content-between text-xs font-semibold text-uppercase tracking-wider mb-2"
                >
                    <span>
                        {label} {required && <span className="text-danger">*</span>}
                    </span>
                </label>
            )}
            <div className="position-relative">
                {leftIcon && (
                    <div
                        className="position-absolute top-50 start-0 translate-middle-y ps-3 text-muted pointer-events-none d-flex align-items-center"
                        style={{ zIndex: 4 }}
                    >
                        {leftIcon}
                    </div>
                )}
                <input
                    ref={ref}
                    id={inputId}
                    type={type}
                    disabled={disabled}
                    className={`form-control ${leftIcon ? 'ps-5' : ''} ${
                        rightElement ? 'pe-5' : ''
                    } ${error ? 'is-invalid' : ''} ${inputClassName}`.trim()}
                    aria-invalid={Boolean(error)}
                    aria-describedby={
                        error
                            ? `${inputId}-error`
                            : helperText
                            ? `${inputId}-helper`
                            : undefined
                    }
                    required={required}
                    {...props}
                />
                {rightElement && (
                    <div
                        className="position-absolute top-50 end-0 translate-middle-y pe-3 d-flex align-items-center"
                        style={{ zIndex: 4 }}
                    >
                        {rightElement}
                    </div>
                )}
            </div>
            {error && (
                <div
                    id={`${inputId}-error`}
                    className="invalid-feedback d-flex align-items-center gap-1 mt-1 text-xs"
                    style={{ display: 'flex' }}
                >
                    <i className="bi bi-exclamation-circle" aria-hidden="true" />
                    <span>{error}</span>
                </div>
            )}
            {!error && helperText && (
                <div id={`${inputId}-helper`} className="form-text text-muted text-xs mt-1">
                    {helperText}
                </div>
            )}
        </div>
    );
});

export default Input;
