import { useState, forwardRef } from 'react';
import Input from './Input';

/**
 * PasswordInput wraps Input with an accessible visibility toggle button.
 */
export const PasswordInput = forwardRef(function PasswordInput(
    { id, ...props },
    ref
) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <Input
            ref={ref}
            id={id}
            type={showPassword ? 'text' : 'password'}
            rightElement={
                <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="btn btn-link p-0 text-muted border-0 text-decoration-none shadow-none"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    tabIndex={-1}
                >
                    <i
                        className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}
                        aria-hidden="true"
                    />
                </button>
            }
            {...props}
        />
    );
});

export default PasswordInput;
