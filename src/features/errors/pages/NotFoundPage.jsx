import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES, getHomeRoute } from '@/constants/routes';
import BrandLogo from '@/components/shared/BrandLogo';

export default function NotFoundPage() {
    const { isAuthenticated, user } = useAuth();

    const destination = isAuthenticated ? getHomeRoute(user?.role) : ROUTES.HOME;
    const buttonLabel = isAuthenticated ? 'Go to Dashboard' : 'Back to Homepage';

    return (
        <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center p-4 bg-canvas text-center">
            <div className="mb-4">
                <BrandLogo height={42} />
            </div>

            <div className="card shadow-sm border border-slate-100 p-4 p-sm-5" style={{ maxWidth: '32rem' }}>
                <div
                    className="badge-soft-danger rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                    style={{ width: 64, height: 64 }}
                >
                    <i className="bi bi-compass fs-1 text-danger" aria-hidden="true" />
                </div>

                <span className="label-sm text-muted mb-1">Error 404</span>
                <h1 className="h3 fw-bold text-dark tracking-tight mb-2">Page Not Found</h1>
                <p className="text-secondary text-sm mb-4">
                    The requested academic page could not be located. It may have moved or the address may be incorrect.
                </p>

                <div className="d-flex flex-column flex-sm-row align-items-center justify-content-center gap-2">
                    <Link
                        to={destination}
                        className="btn btn-gradient w-100 w-sm-auto px-4 py-2 text-sm fw-semibold rounded-3 text-decoration-none shadow-sm"
                    >
                        <i className="bi bi-house-door me-2" aria-hidden="true" />
                        {buttonLabel}
                    </Link>

                    {!isAuthenticated && (
                        <Link
                            to={ROUTES.LOGIN}
                            className="btn btn-white w-100 w-sm-auto px-4 py-2 text-sm fw-semibold rounded-3 text-decoration-none"
                        >
                            <i className="bi bi-box-arrow-in-right me-2" aria-hidden="true" />
                            Sign In
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
