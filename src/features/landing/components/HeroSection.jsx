import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ROUTES, getHomeRoute } from '@/constants/routes';
import emblemImg from '@/assets/images/emblem.png';

export function HeroSection() {
    const { user, isAuthenticated } = useAuth();
    const primaryCtaRoute = isAuthenticated ? getHomeRoute(user?.role) : ROUTES.REGISTER;
    const primaryCtaLabel = isAuthenticated ? 'Go to Dashboard' : 'Get Started Free';

    return (
        <section className="position-relative w-100 py-5 overflow-hidden" style={{ background: '#fbf8ff' }}>
            {/* Background Glows */}
            <div
                className="hero-glow-primary"
                style={{ top: '-10%', left: '20%', width: '420px', height: '420px' }}
                aria-hidden="true"
            />
            <div
                className="hero-glow-secondary"
                style={{ top: '30%', right: '-5%', width: '380px', height: '380px' }}
                aria-hidden="true"
            />

            <div className="container position-relative" style={{ zIndex: 1 }}>
                <div className="row align-items-center g-5 py-lg-4">
                    {/* Left Column: Copy & Actions */}
                    <div className="col-lg-7">
                        {/* Status Badge */}
                        <div className="landing-section-badge mb-4">
                            <span className="pulse-dot" />
                            <span>AI Academic Workspace v2.0</span>
                            <i className="bi bi-arrow-right ms-1 text-primary small" />
                        </div>

                        {/* Main Headline */}
                        <h1
                            className="display-4 fw-extrabold text-dark tracking-tight mb-4"
                            style={{ lineHeight: 1.15, fontWeight: 800 }}
                        >
                            Your Entire Study Journey,{' '}
                            <span className="text-gradient">Smarter.</span>
                        </h1>

                        {/* Supporting Copy */}
                        <p
                            className="fs-5 text-secondary mb-5 leading-relaxed"
                            style={{ maxWidth: '580px', lineHeight: 1.6 }}
                        >
                            Organize your courses, turn academic materials into structured learning,
                            and prepare for exams with AI-powered study tools built for high achievers.
                        </p>

                        {/* CTAs */}
                        <div className="d-flex flex-column flex-sm-row align-items-stretch align-items-sm-center gap-3 mb-5">
                            <Link
                                to={primaryCtaRoute}
                                className="btn btn-gradient text-white fw-semibold px-4 py-3 rounded-3 shadow-md d-inline-flex align-items-center justify-content-center gap-2"
                                style={{ fontSize: '1rem' }}
                            >
                                <span>{primaryCtaLabel}</span>
                                <i className="bi bi-arrow-right" />
                            </Link>

                            <a
                                href="#preview"
                                className="btn btn-white fw-semibold px-4 py-3 rounded-3 border d-inline-flex align-items-center justify-content-center gap-2 text-dark shadow-xs"
                                style={{ fontSize: '1rem' }}
                            >
                                <i className="bi bi-play-circle text-primary fs-5" />
                                <span>Explore Features</span>
                            </a>
                        </div>

                        {/* University Trust / Compatibility Strip */}
                        <div className="pt-4 border-top" style={{ borderColor: 'rgba(193, 198, 215, 0.4)' }}>
                            <p
                                className="small text-muted fw-bold text-uppercase tracking-wider mb-3"
                                style={{ fontSize: '0.6875rem' }}
                            >
                                Built for university curriculums worldwide
                            </p>
                            <div className="d-flex flex-wrap align-items-center gap-4 text-muted small fw-semibold">
                                <span className="d-inline-flex align-items-center gap-2">
                                    <i className="bi bi-mortarboard text-primary" /> MIT
                                </span>
                                <span className="d-inline-flex align-items-center gap-2">
                                    <i className="bi bi-bank text-info" /> Stanford
                                </span>
                                <span className="d-inline-flex align-items-center gap-2">
                                    <i className="bi bi-award text-warning" /> Berkeley
                                </span>
                                <span className="d-inline-flex align-items-center gap-2">
                                    <i className="bi bi-book text-success" /> Oxford
                                </span>
                                <span className="d-inline-flex align-items-center gap-2">
                                    <i className="bi bi-buildings text-danger" /> Cambridge
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Visual Composition with Floating Glass Cards */}
                    <div className="col-lg-5 position-relative d-flex align-items-center justify-content-center py-4">
                        {/* Subtle Emblem Glow disc */}
                        <div
                            className="position-absolute rounded-circle"
                            style={{
                                width: '280px',
                                height: '280px',
                                background: 'radial-gradient(circle, rgba(99, 102, 241, 0.2) 0%, rgba(225, 20, 153, 0.1) 50%, transparent 75%)',
                                filter: 'blur(30px)',
                                pointerEvents: 'none',
                            }}
                        />

                        {/* Centerpiece 3D Emblem */}
                        <div className="position-relative text-center my-3" style={{ zIndex: 2 }}>
                            <img
                                src={emblemImg}
                                alt="CourseMind AI Emblem"
                                className="img-fluid"
                                style={{
                                    maxHeight: '270px',
                                    width: 'auto',
                                    filter: 'drop-shadow(0 20px 32px rgba(99, 102, 241, 0.28))',
                                    transition: 'transform 0.4s ease',
                                }}
                            />
                        </div>

                        {/* Floating Glass Card 1: Course Mastery (Top Left) */}
                        <div
                            className="position-absolute floating-glass-card animate-float-1"
                            style={{
                                top: '5%',
                                left: '-4%',
                                zIndex: 3,
                                width: '210px',
                            }}
                        >
                            <div className="d-flex align-items-center gap-3">
                                <div className="position-relative d-flex align-items-center justify-content-center" style={{ width: '42px', height: '42px' }}>
                                    <svg viewBox="0 0 36 36" style={{ width: '42px', height: '42px', transform: 'rotate(-90deg)' }}>
                                        <circle cx="18" cy="18" r="14" fill="none" stroke="#EDECFF" strokeWidth="3" />
                                        <circle
                                            cx="18"
                                            cy="18"
                                            r="14"
                                            fill="none"
                                            stroke="url(#heroGrad1)"
                                            strokeWidth="3"
                                            strokeDasharray="88, 100"
                                            strokeLinecap="round"
                                        />
                                        <defs>
                                            <linearGradient id="heroGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#0077FE" />
                                                <stop offset="100%" stopColor="#9333EA" />
                                            </linearGradient>
                                        </defs>
                                    </svg>
                                    <span className="position-absolute fw-bold text-dark" style={{ fontSize: '0.6875rem' }}>
                                        88%
                                    </span>
                                </div>
                                <div className="min-w-0">
                                    <div className="fw-bold text-dark text-truncate small">Biochem 301</div>
                                    <div className="text-muted text-truncate" style={{ fontSize: '0.6875rem' }}>
                                        Active Retention
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Floating Glass Card 2: Document Processing (Right Side) */}
                        <div
                            className="position-absolute floating-glass-card animate-float-2 d-none d-sm-block"
                            style={{
                                top: '35%',
                                right: '-8%',
                                zIndex: 3,
                                width: '215px',
                            }}
                        >
                            <div className="d-flex align-items-center gap-2 mb-1">
                                <span
                                    className="d-inline-flex align-items-center justify-content-center rounded-circle bg-success-subtle text-success"
                                    style={{ width: '20px', height: '20px', fontSize: '0.6875rem' }}
                                >
                                    <i className="bi bi-check-lg" />
                                </span>
                                <span className="fw-semibold text-success" style={{ fontSize: '0.6875rem' }}>
                                    Synthesized 4.2s
                                </span>
                            </div>
                            <div className="small fw-semibold text-dark text-truncate">
                                Lec14_Neuroscience.pdf
                            </div>
                            <div className="w-100 rounded-pill bg-light mt-2" style={{ height: '5px', overflow: 'hidden' }}>
                                <div
                                    className="h-100 rounded-pill"
                                    style={{ width: '100%', background: 'linear-gradient(90deg, #0077FE, #6366F1)' }}
                                />
                            </div>
                        </div>

                        {/* Floating Glass Card 3: Practice Quiz (Bottom Left) */}
                        <div
                            className="position-absolute floating-glass-card animate-float-3 d-none d-sm-block"
                            style={{
                                bottom: '2%',
                                left: '2%',
                                zIndex: 3,
                                width: '220px',
                            }}
                        >
                            <div className="d-flex align-items-center justify-content-between mb-1">
                                <span
                                    className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1"
                                    style={{ fontSize: '0.625rem' }}
                                >
                                    Q3 Practice
                                </span>
                                <i className="bi bi-cpu text-secondary small" />
                            </div>
                            <div className="small fw-semibold text-dark text-truncate">
                                Synaptic Plasticity
                            </div>
                            <div className="text-muted" style={{ fontSize: '0.6875rem' }}>
                                Quiz ready • 12 terms
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default HeroSection;
