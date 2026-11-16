import BrandLogo from '@/components/shared/BrandLogo';
import AuthShowcase from '@/features/auth/components/AuthShowcase';

export default function AuthLayout({
    title,
    subtitle,
    children,
}) {
    return (
        <div className="auth-layout min-vh-100 d-flex flex-column flex-lg-row overflow-x-hidden bg-white">
            {/* Left Brand Panel (Desktop: 52%) */}
            <AuthShowcase />

            {/* Right Authentication Panel (Desktop: 48%, Mobile: 100%) */}
            <main className="auth-main flex-grow-1 d-flex flex-column justify-content-between p-4 p-sm-5 p-xl-5">
                {/* Header bar */}
                <div className="w-100 mx-auto d-flex align-items-center justify-content-between" style={{ maxWidth: '28rem' }}>
                    <span className="text-xs text-secondary">Need an institutional license?</span>
                    <a
                        href="mailto:contact@coursemind.ai"
                        className="text-xs fw-semibold text-primary text-decoration-none"
                    >
                        Contact Registrar &rarr;
                    </a>
                </div>

                {/* Form container */}
                <div className="w-100 mx-auto my-auto py-4" style={{ maxWidth: '28rem' }}>
                    {/* Brand Logo */}
                    <div className="mb-4">
                        <BrandLogo height={36} />
                    </div>

                    {/* Page title and description */}
                    {title && (
                        <div className="mb-4">
                            <h2 className="h3 fw-bold text-dark tracking-tight mb-1">{title}</h2>
                            {subtitle && <p className="text-secondary text-sm mb-0">{subtitle}</p>}
                        </div>
                    )}

                    {/* Page Content / Form */}
                    {children}
                </div>

                {/* Footer security & legal links */}
                <div
                    className="w-100 mx-auto pt-4 border-top border-slate-100 d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 text-xs text-muted"
                    style={{ maxWidth: '28rem' }}
                >
                    <div className="d-flex align-items-center gap-1 text-success">
                        <i className="bi bi-shield-check" aria-hidden="true" />
                        <span>End-to-End SSL Encrypted Auth</span>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                        <span className="text-secondary">Terms</span>
                        <span>•</span>
                        <span className="text-secondary">Privacy</span>
                        <span>•</span>
                        <span className="text-secondary">Honor Code</span>
                    </div>
                </div>
            </main>
        </div>
    );
}
