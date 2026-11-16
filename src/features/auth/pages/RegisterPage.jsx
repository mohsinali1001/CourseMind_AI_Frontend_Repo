import AuthLayout from '@/components/layout/AuthLayout';
import RegisterForm from '../components/RegisterForm';

export default function RegisterPage() {
    return (
        <AuthLayout
            title="Create an account"
            subtitle="Join thousands of students organizing courses and mastering exam material."
        >
            <RegisterForm />
        </AuthLayout>
    );
}
