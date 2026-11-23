import AuthLayout from '@/components/layout/AuthLayout';
import ForgotPasswordForm from '../components/ForgotPasswordForm';

/**
 * ForgotPasswordPage
 * Lets a student enter their academic or personal email to receive a secure recovery link.
 */
export default function ForgotPasswordPage() {
    return (
        <AuthLayout
            title="Forgot your password?"
            subtitle="Enter your registered academic or personal email and we'll send you a secure link to reset your password."
        >
            <ForgotPasswordForm />
        </AuthLayout>
    );
}
