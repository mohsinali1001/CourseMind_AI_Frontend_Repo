import { Link } from 'react-router-dom';
import emblem from '@/assets/images/emblem.png';
import { ROUTES } from '@/constants/routes';

export default function AuthShowcase() {
    return (
        <aside className="auth-showcase d-none d-lg-flex flex-column justify-content-between p-5 position-relative overflow-hidden">
            {/* Ambient background glows */}
            <div className="auth-showcase__glow auth-showcase__glow--top" aria-hidden="true" />
            <div className="auth-showcase__glow auth-showcase__glow--mid" aria-hidden="true" />
            <div className="auth-showcase__glow auth-showcase__glow--bottom" aria-hidden="true" />
            <div className="auth-showcase__grid" aria-hidden="true" />

            {/* Top row: Back link + Academic version badge */}
            <div className="position-relative z-1 d-flex align-items-center justify-content-between">
                <Link
                    to={ROUTES.HOME}
                    className="btn btn-sm btn-white rounded-pill px-3 py-1 text-xs d-inline-flex align-items-center gap-2 text-decoration-none shadow-sm"
                >
                    <i className="bi bi-arrow-left" aria-hidden="true" />
                    <span>Back to Homepage</span>
                </Link>

                <div className="badge badge-soft-primary rounded-pill px-3 py-2 d-inline-flex align-items-center gap-2 text-xs">
                    <span className="auth-showcase__ping-dot" aria-hidden="true" />
                    <span>Academic Intelligence v2.4</span>
                </div>
            </div>

            {/* Middle visual composition */}
            <div className="position-relative z-1 my-auto py-4 text-center">
                <div className="mx-auto mb-4" style={{ maxWidth: '28rem' }}>
                    <h1 className="h2 fw-bold text-dark tracking-tight mb-3">
                        Your Learning Journey{' '}
                        <span className="text-gradient">Starts Here.</span>
                    </h1>
                    <p className="text-secondary text-sm leading-relaxed mb-0">
                        Everything you need to organize courses, synthesize complex lectures,
                        and master exam material with calibrated precision.
                    </p>
                </div>

                {/* Central 3D Stage with floating micro-cards */}
                <div className="auth-showcase__stage position-relative mx-auto d-flex align-items-center justify-content-center">
                    {/* Radial center glow */}
                    <div className="auth-showcase__halo" aria-hidden="true" />

                    {/* Central 3D Emblem */}
                    <div className="auth-showcase__emblem animate-float position-relative z-2">
                        <img
                            src={emblem}
                            alt="CourseMind AI Emblem"
                            className="img-fluid drop-shadow"
                            style={{ maxHeight: '200px' }}
                        />
                    </div>

                    {/* Orbiting Glass Micro-Card 1: Retention */}
                    <div className="auth-microcard auth-microcard--top-left position-absolute z-3 p-3 rounded-4 shadow-sm animate-float">
                        <div className="d-flex align-items-center gap-3">
                            <div className="position-relative d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                                <svg className="w-100 h-100" viewBox="0 0 40 40" style={{ transform: 'rotate(-90deg)' }}>
                                    <circle cx="20" cy="20" r="16" stroke="#E2E8F0" strokeWidth="3" fill="transparent" />
                                    <circle
                                        cx="20"
                                        cy="20"
                                        r="16"
                                        stroke="url(#retentionGrad)"
                                        strokeWidth="3"
                                        fill="transparent"
                                        strokeDasharray="100"
                                        strokeDashoffset="12"
                                        strokeLinecap="round"
                                    />
                                    <defs>
                                        <linearGradient id="retentionGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                            <stop offset="0%" stopColor="#0077FE" />
                                            <stop offset="100%" stopColor="#9333EA" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                                <span className="position-absolute text-xs fw-bold text-dark">88%</span>
                            </div>
                            <div className="text-start">
                                <div className="text-xs fw-bold text-dark leading-tight">Biochem 301</div>
                                <div className="text-xs text-success d-flex align-items-center gap-1 mt-1">
                                    <span className="badge-dot bg-success" />
                                    <span>Active Retention</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Orbiting Glass Micro-Card 2: Document Processing */}
                    <div className="auth-microcard auth-microcard--top-right position-absolute z-3 p-2 px-3 rounded-3 shadow-sm animate-float-delayed">
                        <div className="d-flex align-items-center gap-2">
                            <div className="badge-soft-success p-2 rounded-2 d-flex align-items-center justify-content-center">
                                <i className="bi bi-check-lg" aria-hidden="true" />
                            </div>
                            <div className="text-start">
                                <div className="text-xs fw-bold text-dark text-truncate" style={{ maxWidth: 120 }}>
                                    Lec14_Synthesis.pdf
                                </div>
                                <div className="text-muted" style={{ fontSize: '0.6875rem' }}>
                                    Synthesized in 4.2s
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Orbiting Glass Micro-Card 3: Smart Practice */}
                    <div className="auth-microcard auth-microcard--bottom-left position-absolute z-3 p-2 px-3 rounded-3 shadow-sm animate-float">
                        <div className="d-flex align-items-center gap-2">
                            <div
                                className="rounded-2 text-white text-xs fw-bold d-flex align-items-center justify-content-center"
                                style={{
                                    width: 28,
                                    height: 28,
                                    background: 'linear-gradient(135deg, #9333ea, #6366f1)',
                                }}
                            >
                                Q3
                            </div>
                            <div className="text-start">
                                <div className="text-xs fw-bold text-dark">Synaptic Plasticity</div>
                                <div className="text-secondary" style={{ fontSize: '0.6875rem' }}>
                                    <span>Quiz Ready</span> • <span className="text-primary fw-semibold">12 Flashcards</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom institutional trust badges */}
            <div className="position-relative z-1 pt-4 border-top border-slate-200 d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3">
                <span className="text-xs text-secondary font-medium">
                    Trusted by researchers & students worldwide
                </span>
                <div className="d-flex align-items-center gap-3 opacity-75 fw-bold text-xs text-secondary tracking-wider">
                    <span>MIT</span>
                    <span>STANFORD</span>
                    <span>BERKELEY</span>
                    <span>OXFORD</span>
                </div>
            </div>
        </aside>
    );
}
