import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ROUTES, getHomeRoute } from '@/constants/routes';
import emblemImg from '@/assets/images/emblem.png';

export function CtaSection() {
    const { user, isAuthenticated } = useAuth();
    const ctaRoute = isAuthenticated ? getHomeRoute(user?.role) : ROUTES.REGISTER;
    const ctaLabel = isAuthenticated ? 'Go to Dashboard' : 'Get Started Free';

    return (
        <section className="w-100 py-5 bg-white">
            <div className="container py-lg-4">
                <div className="cta-dark-banner p-4 p-md-5 position-relative">
                    <div className="cta-glow-flare-1" aria-hidden="true" />
                    <div className="cta-glow-flare-2" aria-hidden="true" />

                    <img
                        src={emblemImg}
                        alt=""
                        className="position-absolute end-0 bottom-0 d-none d-md-block"
                        style={{
                            width: '240px',
                            opacity: 0.08,
                            pointerEvents: 'none',
                            transform: 'translate(10%, 15%)',
                        }}
                        aria-hidden="true"
                    />

                    <div className="position-relative" style={{ maxWidth: '580px', zIndex: 1 }}>
                        <h2 className="display-6 fw-bold text-white mb-2" style={{ letterSpacing: '-0.025em' }}>
                            Ready to Master Your Next Exam?
                        </h2>
                        <p className="text-white-50 fs-6 mb-4">
                            Organize courses, cite lecture PDFs, and practice smarter in one workspace.
                        </p>
                        <Link
                            to={ctaRoute}
                            className="btn btn-gradient text-white fw-bold px-4 py-3 rounded-3 shadow-lg hero-cta-btn"
                        >
                            <span>{ctaLabel}</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default CtaSection;
