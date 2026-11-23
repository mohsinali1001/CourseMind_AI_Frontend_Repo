import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation } from 'react-router-dom';
import { loginSchema } from '../schemas';
import { useLogin } from '../hooks/useLogin';
import Input from '@/components/ui/Input';
import PasswordInput from '@/components/ui/PasswordInput';
import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage } from '@/utils/getErrorMessage';

export default function LoginForm() {
    const location = useLocation();
    const { login, isPending, error: apiError } = useLogin();

    const initialEmail = location.state?.registeredEmail || '';

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: initialEmail,
            password: '',
            rememberMe: true,
        },
    });

    const onSubmit = async (values) => {
        try {
            await login(values);
        } catch {
            // Error notification and state are handled in useLogin
        }
    };

    const errorMessage = apiError ? getErrorMessage(apiError) : null;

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
                {/* Email Field */}
                <Input
                    label="Academic or Personal Email"
                    type="email"
                    placeholder="student@university.edu"
                    autoComplete="email"
                    leftIcon={<i className="bi bi-envelope" aria-hidden="true" />}
                    error={errors.email?.message}
                    {...register('email')}
                />

                {/* Password Field */}
                <div>
                    <div className="d-flex align-items-center justify-content-between mb-1">
                        <label
                            htmlFor="password"
                            className="form-label text-xs font-semibold text-uppercase tracking-wider mb-0"
                        >
                            Password
                        </label>
                        <Link
                            to={ROUTES.FORGOT_PASSWORD}
                            className="text-xs text-primary fw-semibold text-decoration-none"
                        >
                            Forgot password?
                        </Link>
                    </div>
                    <PasswordInput
                        id="password"
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        leftIcon={<i className="bi bi-lock" aria-hidden="true" />}
                        error={errors.password?.message}
                        {...register('password')}
                    />
                </div>

                {/* Remember Me & Supabase Auth Badge */}
                <div className="d-flex align-items-center justify-content-between pt-1">
                    <div className="form-check mb-0">
                        <input
                            type="checkbox"
                            className="form-check-input"
                            id="rememberMe"
                            {...register('rememberMe')}
                        />
                        <label
                            className="form-check-label text-xs text-secondary user-select-none"
                            htmlFor="rememberMe"
                        >
                            Remember me for 30 days
                        </label>
                    </div>

                    <span className="badge badge-soft-success rounded-pill px-2 py-1 text-xs">
                        Supabase 256-bit Auth
                    </span>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                    <Button
                        type="submit"
                        variant="gradient"
                        isLoading={isPending}
                        loadingText="Signing In..."
                        className="w-100 py-3 rounded-3 shadow-sm font-semibold"
                        rightIcon={<i className="bi bi-arrow-right" aria-hidden="true" />}
                    >
                        Sign In to Workspace
                    </Button>
                </div>

                {/* Switch to Registration link */}
                <p className="text-center text-xs text-secondary mt-3 mb-0">
                    Don't have an academic account?{' '}
                    <Link
                        to={ROUTES.REGISTER}
                        className="fw-semibold text-primary text-decoration-none"
                    >
                        Sign up for free
                    </Link>
                </p>
            </form>
        </>
    );
}
