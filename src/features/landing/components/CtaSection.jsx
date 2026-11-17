import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ROUTES, getHomeRoute } from '@/constants/routes';
import emblemImg from '@/assets/images/emblem.png';

export function CtaSection() {
    const { user, isAuthenticated } = useAuth();
    const ctaRoute = isAuthenticated ? getHomeRoute(user?.role) : ROUTES.REGISTER;
    const ctaLabel = isAuthenticated ? 'Go to Your Dashboard' : 'Start Learning Smarter — Free for Students';

    return (
        <section className="w-100 py-5" style={{ background: '#fbf8ff' }}>
            <div className="container py-lg-4">
                <div className="cta-dark-banner p-4 p-md-5 position-relative">
                    {/* Ambient Glowing Flares */}
                    <div className="cta-glow-flare-1" aria-hidden="true" />
                    <div className="cta-glow-flare-2" aria-hidden="true" />

                    {/* Faint Watermark Emblem on Desktop */}
                    <img
                        src={emblemImg}
                        alt=""
                        className="position-absolute end-0 bottom-0 d-none d-md-block"
                        style={{
                            width: '260px',
                            opacity: 0.08,
                            pointerEvents: 'none',
                            transform: 'translate(10%, 15%)',
                        }}
                        aria-hidden="true"
                    />

                    {/* Content */}
                    <div className="position-relative z-1" style={{ maxWidth: '640px' }}>
                        {/* Student Badge */}
                        <div
                            className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-4"
                            style={{
                                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                border: '1px solid rgba(255, 255, 255, 0.18)',
                                backdropFilter: 'blur(8px)',
                            }}
                        >
                            <span
                                className="rounded-circle d-inline-block bg-success"
                                style={{ width: '8px', height: '8px' }}
                            />
                            <span className="small text-white fw-semibold" style={{ fontSize: '0.75rem' }}>
                                Free Student Access for University Learners
                            </span>
                        </div>

                        {/* Heading */}
                        <h2 className="display-6 display-md-5 fw-extrabold text-white tracking-tight mb-3">
                            Make Every Study Session Count.
                        </h2>

                        {/* Lead text */}
                        <p className="text-white-50 fs-6 leading-relaxed mb-4">
                            Bring your courses, materials, and preparation into one organized workspace.
                            Stop drowning in slides and start walking into exams with complete confidence.
                        </p>

                        {/* Main Action Button */}
                        <div className="mb-4">
                            <Link
                                to={ctaRoute}
                                className="btn btn-gradient text-white fw-bold px-4 py-3 rounded-3 shadow-lg d-inline-flex align-items-center gap-2"
                                style={{ fontSize: '1rem' }}
                            >
                                <span>{ctaLabel}</span>
                                <i className="bi bi-arrow-right" />
                            </Link>
                        </div>

                        {/* Perks / Fine print */}
                        <div className="d-flex align-items-center gap-2 text-white-50 small" style={{ fontSize: '0.75rem' }}>
                            <i className="bi bi-patch-check-fill text-success" />
                            <span>Instant setup • No credit card required • Designed for university courses</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default CtaSection;
