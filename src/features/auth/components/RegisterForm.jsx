import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { registerSchema } from '../schemas';
import { useRegister } from '../hooks/useRegister';
import PasswordStrength from './PasswordStrength';
import Input from '@/components/ui/Input';
import PasswordInput from '@/components/ui/PasswordInput';
import Button from '@/components/ui/Button';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage, getFieldErrors } from '@/utils/getErrorMessage';

export default function RegisterForm() {
    const { register: registerUser, isPending, error: apiError } = useRegister();

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            full_name: '',
            email: '',
            password: '',
            confirm_password: '',
        },
    });

    const watchedPassword = watch('password');

    const onSubmit = async (values) => {
        try {
            await registerUser(values);
        } catch {
            // Error handling & toast in useRegister
        }
    };

    const serverFieldErrors = apiError ? getFieldErrors(apiError) : {};
    const generalErrorMessage = apiError ? getErrorMessage(apiError) : null;

    return (
        <>
            {/* General API Error Banner */}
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
                {/* Full Name */}
                <Input
                    label="Full Name"
                    placeholder="e.g. Alex Chen"
                    autoComplete="name"
                    leftIcon={<i className="bi bi-person" aria-hidden="true" />}
                    error={errors.full_name?.message || serverFieldErrors.full_name}
                    {...register('full_name')}
                />

                {/* Academic or Personal Email */}
                <Input
                    label="Academic or Personal Email"
                    type="email"
                    placeholder="student@university.edu"
                    autoComplete="email"
                    leftIcon={<i className="bi bi-envelope" aria-hidden="true" />}
                    error={errors.email?.message || serverFieldErrors.email}
                    {...register('email')}
                />

                {/* Password with Strength Meter */}
                <div>
                    <PasswordInput
                        id="registerPassword"
                        label="Password"
                        placeholder="Create a strong password"
                        autoComplete="new-password"
                        leftIcon={<i className="bi bi-lock" aria-hidden="true" />}
                        error={errors.password?.message || serverFieldErrors.password}
                        {...register('password')}
                    />
                    <PasswordStrength password={watchedPassword} />
                </div>

                {/* Confirm Password */}
                <PasswordInput
                    id="confirmPassword"
                    label="Confirm Password"
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    leftIcon={<i className="bi bi-shield-lock" aria-hidden="true" />}
                    error={errors.confirm_password?.message}
                    {...register('confirm_password')}
                />

                {/* Submit Button */}
                <div className="pt-2">
                    <Button
                        type="submit"
                        variant="gradient"
                        isLoading={isPending}
                        loadingText="Creating Account..."
                        className="w-100 py-3 rounded-3 shadow-sm font-semibold auth-submit-btn"
                        rightIcon={<i className="bi bi-arrow-right" aria-hidden="true" />}
                    >
                        Create Academic Account
                    </Button>
                </div>

                {/* Switch to Login link */}
                <p className="text-center text-xs text-secondary mt-3 mb-0">
                    Already have an account?{' '}
                    <Link
                        to={ROUTES.LOGIN}
                        className="fw-semibold text-primary text-decoration-none"
                    >
                        Sign in
                    </Link>
                </p>
            </form>
        </>
    );
}
