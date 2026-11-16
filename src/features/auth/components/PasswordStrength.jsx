import { useMemo } from 'react';
import { evaluatePassword } from '../schemas';

/**
 * Reusable password strength feedback component.
 * Displays a progressive colored meter and checklist for requirements.
 */
export default function PasswordStrength({ password = '' }) {
    const { requirements, label, color, percent } = useMemo(
        () => evaluatePassword(password),
        [password]
    );

    if (!password) {
        return null;
    }

    return (
        <div className="password-strength mt-2" aria-live="polite">
            <div className="d-flex align-items-center justify-content-between mb-1">
                <span className="text-xs text-muted">Password strength</span>
                <span className={`text-xs fw-semibold text-${color}`}>{label}</span>
            </div>

            <div
                className="progress password-strength__bar mb-2"
                style={{ height: '4px', backgroundColor: '#e8eaf2' }}
            >
                <div
                    className={`progress-bar bg-${color}`}
                    role="progressbar"
                    style={{
                        width: `${percent}%`,
                        transition: 'width 0.3s ease, background-color 0.3s ease',
                    }}
                    aria-valuenow={percent}
                    aria-valuemin="0"
                    aria-valuemax="100"
                />
            </div>

            <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
                {requirements.map((req) => (
                    <li
                        key={req.id}
                        className={`d-flex align-items-center gap-1 text-xs ${
                            req.met ? 'text-success fw-medium' : 'text-muted'
                        }`}
                        style={{ fontSize: '0.75rem' }}
                    >
                        <i
                            className={`bi ${req.met ? 'bi-check-circle-fill' : 'bi-circle'} me-1`}
                            aria-hidden="true"
                        />
                        <span>{req.label}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
