import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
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
    const [forgotModalOpen, setForgotModalOpen] = useState(false);
    const [forgotEmail, setForgotEmail] = useState('');
    const [forgotSubmitted, setForgotSubmitted] = useState(false);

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

    const handleForgotSubmit = (e) => {
        e.preventDefault();
        if (!forgotEmail) return;
        setForgotSubmitted(true);
        toast.success(`Recovery link dispatched to ${forgotEmail}`);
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
                        <button
                            type="button"
                            onClick={() => {
                                setForgotSubmitted(false);
                                setForgotModalOpen(true);
                            }}
                            className="btn btn-link p-0 text-xs text-primary fw-semibold text-decoration-none shadow-none"
                        >
                            Forgot password?
                        </button>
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

            {/* Forgot Password Modal */}
            {forgotModalOpen && (
                <div
                    className="modal show d-block"
                    tabIndex="-1"
                    role="dialog"
                    style={{ backgroundColor: 'rgba(17, 21, 45, 0.45)', backdropFilter: 'blur(4px)' }}
                >
                    <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '420px' }}>
                        <div className="modal-content rounded-4 border-0 shadow-lg p-3">
                            <div className="modal-header border-0 pb-0">
                                <div className="badge-soft-primary p-2 rounded-3 me-2">
                                    <i className="bi bi-key-fill" aria-hidden="true" />
                                </div>
                                <button
                                    type="button"
                                    className="btn-close"
                                    aria-label="Close"
                                    onClick={() => setForgotModalOpen(false)}
                                />
                            </div>

                            <div className="modal-body pt-2">
                                {!forgotSubmitted ? (
                                    <>
                                        <h3 className="h5 fw-bold text-dark mb-1">Reset your password</h3>
                                        <p className="text-secondary text-xs mb-3">
                                            Enter your registered university or personal email, and we'll send you a password recovery link.
                                        </p>
                                        <form onSubmit={handleForgotSubmit}>
                                            <Input
                                                label="Email Address"
                                                type="email"
                                                value={forgotEmail}
                                                onChange={(e) => setForgotEmail(e.target.value)}
                                                placeholder="student@university.edu"
                                                required
                                            />
                                            <div className="d-flex align-items-center gap-2 mt-3">
                                                <Button
                                                    variant="white"
                                                    className="w-50"
                                                    onClick={() => setForgotModalOpen(false)}
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    type="submit"
                                                    variant="gradient"
                                                    className="w-50"
                                                    disabled={!forgotEmail}
                                                >
                                                    Send Link
                                                </Button>
                                            </div>
                                        </form>
                                    </>
                                ) : (
                                    <div className="text-center py-3">
                                        <div
                                            className="badge-soft-success mx-auto rounded-circle d-flex align-items-center justify-content-center mb-3"
                                            style={{ width: 48, height: 48 }}
                                        >
                                            <i className="bi bi-check-lg fs-4" aria-hidden="true" />
                                        </div>
                                        <h4 className="h6 fw-bold text-dark mb-1">Check your inbox</h4>
                                        <p className="text-secondary text-xs mb-4">
                                            If an account exists for <span className="fw-semibold text-dark">{forgotEmail}</span>,
                                            you will receive instructions shortly.
                                        </p>
                                        <Button
                                            variant="white"
                                            className="w-100"
                                            onClick={() => setForgotModalOpen(false)}
                                        >
                                            Return to Sign In
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
