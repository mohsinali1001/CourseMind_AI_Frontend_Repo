import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { resetPasswordSchema } from '../schemas';
import { useResetPassword } from '../hooks/useResetPassword';
import PasswordInput from '@/components/ui/PasswordInput';
import PasswordStrength from './PasswordStrength';
import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage, getFieldErrors } from '@/utils/getErrorMessage';

/**
 * ResetPasswordForm
 * Implements Stitch design for "Create a New Password" form.
 */
export default function ResetPasswordForm({
    recoveryMode,
    tokenHash,
    accessToken,
    onTokenExpired,
    onResetSuccess,
}) {
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            password: '',
            confirm_password: '',
        },
    });

    const watchedPassword = watch('password');

    const {
        mutate: resetPassword,
        isPending,
        error: apiError,
    } = useResetPassword({
        onSuccess: () => {
            onResetSuccess?.();
        },
        onError: (err) => {
            const status = err?.response?.status;
            const code = err?.response?.data?.error?.code;
            if (status === 401 || code === 'INVALID_TOKEN') {
                onTokenExpired?.();
            }
        },
    });

    const onSubmit = (values) => {
        if (recoveryMode === 'access_token' || (!tokenHash && accessToken)) {
            resetPassword({
                access_token: accessToken,
                password: values.password,
            });
            return;
        }

        resetPassword({
            token_hash: tokenHash,
            password: values.password,
        });
    };

    const serverFieldErrors = apiError ? getFieldErrors(apiError) : {};
    const generalErrorMessage =
        apiError && !serverFieldErrors.password && errStatusNotHandled(apiError)
            ? getErrorMessage(apiError)
            : null;

    function errStatusNotHandled(err) {
        const status = err?.response?.status;
        return status !== 401;
    }

    return (
        <>
            {/* Contextual API Error Banner */}
            {generalErrorMessage && (
                <div
                    className="alert alert-danger py-2 px-3 rounded-3 d-flex align-items-center gap-2 text-xs mb-3"
                    role="alert"
                >
                    <i className="bi bi-exclamation-triangle-fill flex-shrink-0" aria-hidden="true" />
                    <div className="flex-grow-1">{generalErrorMessage}</div>
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="d-flex flex-column gap-3">
                {/* New Password Field */}
                <div>
                    <label
                        htmlFor="new-password"
                        className="form-label text-xs font-semibold text-uppercase tracking-wider mb-1"
                    >
                        New Password
                    </label>
                    <PasswordInput
                        id="new-password"
                        placeholder="Create a strong password"
                        autoComplete="new-password"
                        leftIcon={<i className="bi bi-lock" aria-hidden="true" />}
                        error={errors.password?.message || serverFieldErrors.password}
                        {...register('password')}
                    />
                    <PasswordStrength password={watchedPassword} />
                </div>

                {/* Confirm Password Field */}
                <div>
                    <label
                        htmlFor="confirm-password"
                        className="form-label text-xs font-semibold text-uppercase tracking-wider mb-1"
                    >
                        Confirm New Password
                    </label>
                    <PasswordInput
                        id="confirm-password"
                        placeholder="Re-enter your new password"
                        autoComplete="new-password"
                        leftIcon={<i className="bi bi-lock-fill" aria-hidden="true" />}
                        error={errors.confirm_password?.message}
                        {...register('confirm_password')}
                    />
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                    <Button
                        type="submit"
                        variant="gradient"
                        isLoading={isPending}
                        loadingText="Updating Password..."
                        className="w-100 py-3 rounded-3 shadow-sm font-semibold auth-submit-btn"
                        rightIcon={<i className="bi bi-shield-check" aria-hidden="true" />}
                    >
                        Reset Password
                    </Button>
                </div>

                {/* Back to Login link */}
                <p className="text-center text-xs text-secondary mt-3 mb-0">
                    Remember your credentials?{' '}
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
