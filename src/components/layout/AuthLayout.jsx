import { Link } from 'react-router-dom';
import BrandLogo from '@/components/shared/BrandLogo';
import AuthShowcase from '@/features/auth/components/AuthShowcase';
import { ROUTES } from '@/constants/routes';

export default function AuthLayout({
    title,
    subtitle,
    children,
}) {
    return (
        <div className="auth-layout min-vh-100 d-flex flex-column flex-lg-row overflow-x-hidden bg-white">
            {/* Left Brand Panel (Desktop >= 992px) */}
            <AuthShowcase />

            {/* Right Authentication Panel (Desktop: 48%, Mobile: 100%) */}
            <main className="auth-main flex-grow-1 d-flex flex-column justify-content-center align-items-center">
                <div className="auth-form-container">
                    {/* Mobile Back Link (< 992px) */}
                    <div className="d-lg-none mb-3">
                        <Link
                            to={ROUTES.HOME}
                            className="auth-back-link text-xs fw-semibold text-secondary text-decoration-none"
                        >
                            <i className="bi bi-arrow-left" aria-hidden="true" />
                            <span>Back to Homepage</span>
                        </Link>
                    </div>

                    {/* Brand Logo */}
                    <div className="auth-brand-wrap">
                        <BrandLogo height={36} />
                    </div>

                    {/* Page title and description */}
                    {title && (
                        <div className="auth-header-wrap">
                            <h2 className="h3 fw-bold text-dark tracking-tight mb-1">{title}</h2>
                            {subtitle && <p className="text-secondary text-sm mb-0">{subtitle}</p>}
                        </div>
                    )}

                    {/* Page Content / Form */}
                    {children}
                </div>
            </main>
        </div>
    );
}
