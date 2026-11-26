import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { forgotPasswordSchema } from '../schemas';
import { useForgotPassword } from '../hooks/useForgotPassword';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage } from '@/utils/getErrorMessage';

/**
 * ForgotPasswordForm
 * Implements Stitch designs for "Forgot your password?" form and "Check your inbox" success states.
 */
export default function ForgotPasswordForm() {
    const [submittedEmail, setSubmittedEmail] = useState(null);

    const {
        mutate: sendResetLink,
        isPending,
        error: apiError,
    } = useForgotPassword({
        onSuccess: (_data, email) => {
            setSubmittedEmail(email);
        },
    });

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: {
            email: '',
        },
    });

    const onSubmit = (values) => {
        sendResetLink(values.email);
    };

    const errorMessage = apiError ? getErrorMessage(apiError) : null;

    // State 2: Generic Success Screen ("Check your inbox")
    if (submittedEmail) {
        return (
            <div className="text-center py-2">
                <div
                    className="badge-soft-primary mx-auto rounded-circle d-flex align-items-center justify-content-center mb-3.5"
                    style={{ width: 60, height: 60 }}
                >
                    <i className="bi bi-envelope-check fs-2 text-primary" aria-hidden="true" />
                </div>

                <h3 className="h4 fw-bold text-dark mb-2">Check your inbox</h3>
                <p className="text-secondary text-sm mb-4 mx-auto" style={{ maxWidth: '24rem', lineHeight: 1.6 }}>
                    If an account exists with <span className="fw-semibold text-dark">{submittedEmail}</span>,
                    a password reset link has been sent.
                </p>

                {/* Security Advisory Box */}
                <div className="p-3 bg-light rounded-3 border border-light-subtle text-start mb-4">
                    <div className="d-flex align-items-center gap-2 mb-1.5">
                        <i className="bi bi-shield-lock-fill text-primary text-xs" aria-hidden="true" />
                        <span className="fw-semibold text-dark text-xs">Security Note</span>
                    </div>
                    <p className="text-secondary text-2xs mb-0" style={{ lineHeight: 1.5 }}>
                        For your protection, password reset links expire after 15 minutes. If you don't receive
                        an email within a few minutes, please check your spam or institutional mail filter.
                    </p>
                </div>

                <div className="d-flex flex-column gap-2">
                    <Button
                        type="button"
                        variant="white"
                        className="w-100 py-2.5 rounded-3 border border-light-subtle text-sm"
                        onClick={() => setSubmittedEmail(null)}
                    >
                        Try another email
                    </Button>

                    <Link
                        to={ROUTES.LOGIN}
                        className="text-xs text-primary fw-semibold text-decoration-none py-1"
                    >
                        &larr; Return to Sign In
                    </Link>
                </div>
            </div>
        );
    }

    // State 1: Request Form
    return (
        <>
            {/* Contextual API Error Banner */}
            {errorMessage && (
                <div
                    className="alert alert-danger py-2 px-3 rounded-3 d-flex align-items-center gap-2 text-xs mb-3"
                    role="alert"
                >
                    <i className="bi bi-exclamation-triangle-fill flex-shrink-0" aria-hidden="true" />
                    <div className="flex-grow-1">{errorMessage}</div>
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="d-flex flex-column gap-3">
                <div>
                    <Input
                        label="Academic or Personal Email"
                        type="email"
                        placeholder="student@university.edu"
                        autoComplete="email"
                        leftIcon={<i className="bi bi-envelope" aria-hidden="true" />}
                        error={errors.email?.message}
                        {...register('email')}
                    />
                    <span className="text-muted text-2xs d-block mt-1">
                        Must be your institution-issued or registered email.
                    </span>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                    <Button
                        type="submit"
                        variant="gradient"
                        isLoading={isPending}
                        loadingText="Sending Link..."
                        className="w-100 py-3 rounded-3 shadow-sm font-semibold auth-submit-btn"
                        rightIcon={<i className="bi bi-arrow-right" aria-hidden="true" />}
                    >
                        Send Reset Link
                    </Button>
                </div>

                {/* Return to Sign In link */}
                <p className="text-center text-xs text-secondary mt-3 mb-0">
                    Remember your password?{' '}
                    <Link
                        to={ROUTES.LOGIN}
                        className="fw-semibold text-primary text-decoration-none"
                    >
                        Back to sign in
                    </Link>
                </p>
            </form>
        </>
    );
}
