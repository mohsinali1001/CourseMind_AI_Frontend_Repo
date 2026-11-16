import AuthLayout from '@/components/layout/AuthLayout';
import LoginForm from '../components/LoginForm';

export default function LoginPage() {
    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in with your university or personal email to access your workspace."
        >
            <LoginForm />
        </AuthLayout>
    );
}
