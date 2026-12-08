import { useState, useEffect } from 'react';
import { useLocation, useSearchParams, Link } from 'react-router-dom';
import AuthLayout from '@/components/layout/AuthLayout';
import ResetPasswordForm from '../components/ResetPasswordForm';
import { ROUTES } from '@/constants/routes';
import { parseRecoveryLink, RECOVERY_MODES } from '../utils/recoveryLink';

/**
 * ResetPasswordPage
 * Captures password-recovery credentials (token_hash query or Supabase access_token hash)
 * in React memory, strips sensitive parameters/hash fragments from the URL, and renders
 * the reset form, expired/invalid state, or success state.
 */
export default function ResetPasswordPage() {
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();

    // Capture initial query/hash recovery credentials in memory before stripping the URL.
    const [recoveryState] = useState(() =>
        parseRecoveryLink(
            location.search,
            location.hash || (typeof window !== 'undefined' ? window.location.hash : '')
        )
    );
    const [isExpired, setIsExpired] = useState(
        () =>
            recoveryState.mode === RECOVERY_MODES.EXPIRED ||
            recoveryState.mode === RECOVERY_MODES.UNSUPPORTED
    );
    const [isSuccess, setIsSuccess] = useState(false);

    // Strip sensitive token parameters and hash fragments from the browser address bar immediately.
    useEffect(() => {
        if (typeof window !== 'undefined' && window.location.hash) {
            window.history.replaceState(
                null,
                '',
                `${window.location.pathname}${window.location.search}`
            );
        }

        if (
            searchParams.has('token_hash') ||
            searchParams.has('token') ||
            searchParams.has('type') ||
            searchParams.has('error') ||
            searchParams.has('error_code') ||
            searchParams.has('error_description')
        ) {
            const nextParams = new URLSearchParams(searchParams);
            nextParams.delete('token_hash');
            nextParams.delete('token');
            nextParams.delete('type');
            nextParams.delete('error');
            nextParams.delete('error_code');
            nextParams.delete('error_description');
            setSearchParams(nextParams, { replace: true });
        }
    }, [searchParams, setSearchParams]);

    // State 1: Password Updated Successfully (matches updated.html)
    if (isSuccess) {
        return (
            <AuthLayout>
                <div className="text-center py-3">
                    <div
                        className="badge-soft-success mx-auto rounded-circle d-flex align-items-center justify-content-center mb-3.5"
                        style={{ width: 64, height: 64 }}
                    >
                        <i className="bi bi-check-circle-fill fs-1 text-success" aria-hidden="true" />
                    </div>

                    <h2 className="h4 fw-bold text-dark mb-2">Password Updated</h2>
                    <p className="text-secondary text-sm mb-4 mx-auto" style={{ maxWidth: '24rem', lineHeight: 1.6 }}>
                        Your account credentials have been successfully updated. All active sessions have been
                        secured and you can now sign in with your new password.
                    </p>

                    <div className="p-3 bg-light rounded-3 border border-light-subtle text-start mb-4">
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <i className="bi bi-shield-check text-success text-xs" aria-hidden="true" />
                            <span className="fw-semibold text-dark text-xs">Security Verified</span>
                        </div>
                        <p className="text-secondary text-2xs mb-0">
                            All previous session tokens have been invalidated for your security.
                        </p>
                    </div>

                    <Link
                        to={ROUTES.LOGIN}
                        className="btn btn-gradient w-100 py-3 rounded-3 shadow-sm font-semibold d-inline-flex align-items-center justify-content-center gap-2 text-decoration-none"
                    >
                        <span>Sign In to CourseMind</span>
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                    </Link>
                </div>
            </AuthLayout>
        );
    }

    const hasValidCredentials =
        (recoveryState.mode === RECOVERY_MODES.TOKEN_HASH && Boolean(recoveryState.tokenHash)) ||
        (recoveryState.mode === RECOVERY_MODES.ACCESS_TOKEN && Boolean(recoveryState.accessToken));

    // State 2: Missing, Unsupported, Expired, or Invalid Token Link (matches expired.html)
    if (!hasValidCredentials || isExpired) {
        const isUnsupported = recoveryState.mode === RECOVERY_MODES.UNSUPPORTED && !recoveryState.error;

        return (
            <AuthLayout>
                <div className="text-center py-3">
                    <div
                        className="badge-soft-warning mx-auto rounded-circle d-flex align-items-center justify-content-center mb-3.5"
                        style={{ width: 64, height: 64 }}
                    >
                        <i className="bi bi-shield-exclamation fs-1 text-warning" aria-hidden="true" />
                    </div>

                    <h2 className="h4 fw-bold text-dark mb-2">Reset Link Expired or Invalid</h2>
                    <p className="text-secondary text-sm mb-4 mx-auto" style={{ maxWidth: '24rem', lineHeight: 1.6 }}>
                        {isUnsupported
                            ? 'This password reset link is missing verification credentials or is no longer valid. Please request a fresh reset link.'
                            : 'For your security, CourseMind AI password reset links expire after 15 minutes or become invalid once used.'}
                    </p>

                    <div className="p-3 bg-light rounded-3 border border-light-subtle text-start mb-4">
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <i className="bi bi-info-circle text-primary text-xs" aria-hidden="true" />
                            <span className="fw-semibold text-dark text-xs">Need a fresh link?</span>
                        </div>
                        <p className="text-secondary text-2xs mb-0">
                            Please request a new reset link. It will be dispatched immediately to your email.
                        </p>
                    </div>

                    <div className="d-flex flex-column gap-2">
                        <Link
                            to={ROUTES.FORGOT_PASSWORD}
                            className="btn btn-gradient w-100 py-3 rounded-3 shadow-sm font-semibold d-inline-flex align-items-center justify-content-center gap-2 text-decoration-none"
                        >
                            <span>Request a New Link</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>

                        <Link
                            to={ROUTES.LOGIN}
                            className="text-xs text-primary fw-semibold text-decoration-none py-1 mt-1"
                        >
                            &larr; Return to Sign In
                        </Link>
                    </div>
                </div>
            </AuthLayout>
        );
    }

    // State 3: Active Reset Password Form
    return (
        <AuthLayout
            title="Create a New Password"
            subtitle="Choose a strong password to secure your CourseMind AI account."
        >
            <ResetPasswordForm
                recoveryMode={recoveryState.mode}
                tokenHash={recoveryState.tokenHash}
                accessToken={recoveryState.accessToken}
                onTokenExpired={() => setIsExpired(true)}
                onResetSuccess={() => setIsSuccess(true)}
            />
        </AuthLayout>
    );
}
