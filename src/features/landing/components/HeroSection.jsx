import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ROUTES, getHomeRoute } from '@/constants/routes';
import emblemImg from '@/assets/images/emblem.png';

const HERO_PREVIEWS = [
    {
        id: 'mastery',
        pillClass: 'cm-hero__pill--1',
        pillTitle: '88% Topic Mastery',
        pillSub: 'CS 301 • AI',
        badgeText: 'Topic Insights',
        badgeClass: 'bg-primary-subtle text-primary',
        heading: 'Alpha-Beta Pruning • 88% Accuracy',
        detail: 'High exam frequency • 14 drills completed',
        progress: 88,
    },
    {
        id: 'citation',
        pillClass: 'cm-hero__pill--2',
        pillTitle: 'Lec14.pdf • Page 4 Cited',
        pillSub: 'RAG Answer',
        badgeText: 'Well Supported',
        badgeClass: 'bg-success-subtle text-success',
        heading: 'Optimal move ordering halves branching to √b',
        detail: 'Source: Lec14_AlphaBeta.pdf • Page 4',
        progress: null,
    },
    {
        id: 'pastpaper',
        pillClass: 'cm-hero__pill--3',
        pillTitle: '18 Verified Past Questions',
        pillSub: 'Exam Archive',
        badgeText: 'Reviewed',
        badgeClass: 'bg-secondary-subtle text-secondary',
        heading: '2024 Final Exam • Question 2(b) (5 Marks)',
        detail: 'Mapped to Adversarial Search & Pruning',
        progress: null,
    },
];

const HERO_ACTS = [
    { act: '1', label: '01 Ingest' },
    { act: '2', label: '02 Synthesize' },
    { act: '3', label: '03 Master' },
];

export function HeroSection() {
    const { user, isAuthenticated } = useAuth();
    const [activePreviewId, setActivePreviewId] = useState('mastery');
    const sectionRef = useRef(null);
    const stageRef = useRef(null);

    const primaryCtaRoute = isAuthenticated ? getHomeRoute(user?.role) : ROUTES.REGISTER;
    const primaryCtaLabel = isAuthenticated ? 'Go to Dashboard' : 'Get Started Free';

    const activePreview =
        HERO_PREVIEWS.find((item) => item.id === activePreviewId) || HERO_PREVIEWS[0];

    useEffect(() => {
        const sectionEl = sectionRef.current;
        if (!sectionEl) return undefined;

        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        let rafId = null;

        const updateScrollProgress = () => {
            rafId = null;
            const isDesktop = window.innerWidth >= 992;
            const prefersReduced = reducedMotionQuery.matches;

            if (!isDesktop || prefersReduced) {
                sectionEl.style.setProperty('--hero-progress', '0');
                if (sectionEl.dataset.heroAct !== '1') {
                    sectionEl.dataset.heroAct = '1';
                }
                return;
            }

            const rect = sectionEl.getBoundingClientRect();
            const navbarOffset = 72;
            const scrollableDistance = Math.max(1, rect.height - (window.innerHeight - navbarOffset));
            const scrolled = Math.min(scrollableDistance, Math.max(0, navbarOffset - rect.top));
            const progress = Number((scrolled / scrollableDistance).toFixed(4));

            sectionEl.style.setProperty('--hero-progress', String(progress));

            const nextAct = progress < 0.33 ? '1' : progress < 0.7 ? '2' : '3';
            if (sectionEl.dataset.heroAct !== nextAct) {
                sectionEl.dataset.heroAct = nextAct;
            }
        };

        const scheduleUpdate = () => {
            if (rafId !== null) return;
            rafId = window.requestAnimationFrame(updateScrollProgress);
        };

        updateScrollProgress();
        window.addEventListener('scroll', scheduleUpdate, { passive: true });
        window.addEventListener('resize', scheduleUpdate, { passive: true });
        reducedMotionQuery.addEventListener?.('change', scheduleUpdate);

        return () => {
            window.removeEventListener('scroll', scheduleUpdate);
            window.removeEventListener('resize', scheduleUpdate);
            reducedMotionQuery.removeEventListener?.('change', scheduleUpdate);
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, []);

    return (
        <section ref={sectionRef} className="cm-hero-runway landing-hero w-100" data-hero-act="1">
            <div ref={stageRef} className="cm-hero-stage">
                {/* Ambient Optical Backdrop Glow */}
                <div className="cm-hero__aura" aria-hidden="true" />
                <div className="hero-glow-primary" style={{ top: '-12%', left: '16%' }} aria-hidden="true" />
                <div className="hero-glow-secondary" style={{ top: '28%', right: '-6%' }} aria-hidden="true" />

                <div className="cm-hero__grid position-relative" style={{ zIndex: 1 }}>
                    {/* Left Column: Punchy Copy & Actions */}
                    <div className="cm-hero__content hero-content-col">
                        <div className="landing-section-badge mb-4">
                            <span className="pulse-dot" />
                            <span>AI Academic Workspace</span>
                        </div>

                        <h1 className="landing-hero-title mb-4">
                            Your Entire Study Journey,{' '}
                            <span className="text-gradient">Smarter.</span>
                        </h1>

                        <p className="landing-hero-lead mb-4 mb-lg-5">
                            Turn lecture PDFs and past exams into citation-backed answers, targeted drills, and daily study plans.
                        </p>

                        <div className="hero-cta-group d-flex flex-column flex-sm-row align-items-stretch align-items-sm-center gap-3 mb-5">
                            <Link
                                to={primaryCtaRoute}
                                className="btn btn-gradient text-white fw-semibold px-4 py-3 rounded-3 shadow-md hero-cta-btn"
                            >
                                <span>{primaryCtaLabel}</span>
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                            </Link>

                            <a
                                href="#features"
                                className="btn btn-white fw-semibold px-4 py-3 rounded-3 border text-dark shadow-xs hero-cta-btn"
                            >
                                <i className="bi bi-grid-1x2 text-primary fs-5" aria-hidden="true" />
                                <span>Explore Features</span>
                            </a>
                        </div>

                        <div className="hero-trust-strip pt-4">
                            <p
                                className="small text-muted fw-bold text-uppercase mb-3"
                                style={{ fontSize: '0.6875rem', letterSpacing: '0.06em' }}
                            >
                                Built for university curriculums worldwide
                            </p>
                            <div className="hero-trust-row d-flex flex-wrap align-items-center gap-4">
                                <span className="hero-trust-item">
                                    <i className="bi bi-mortarboard text-primary" aria-hidden="true" /> MIT
                                </span>
                                <span className="hero-trust-item">
                                    <i className="bi bi-bank text-info" aria-hidden="true" /> Stanford
                                </span>
                                <span className="hero-trust-item">
                                    <i className="bi bi-award text-warning" aria-hidden="true" /> Berkeley
                                </span>
                                <span className="hero-trust-item">
                                    <i className="bi bi-book text-success" aria-hidden="true" /> Oxford
                                </span>
                                <span className="hero-trust-item">
                                    <i className="bi bi-buildings text-danger" aria-hidden="true" /> Cambridge
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Interactive Visual Stage (Desktop >= 992px only) */}
                    <div className="cm-hero__visual hero-visual-col d-none d-lg-block">
                        <div className="cm-hero__visual-card hero-luminous-stage">
                            <div className="cm-hero__emblem hero-emblem-wrap">
                                <img
                                    src={emblemImg}
                                    alt="CourseMind AI Emblem"
                                    className="img-fluid hero-emblem-img"
                                />
                            </div>

                            {/* 3 Interactive Clickable Pills */}
                            <div className="hero-pill-selector" role="tablist" aria-label="Workspace highlights">
                                {HERO_PREVIEWS.map((item) => {
                                    const isActive = item.id === activePreview.id;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            role="tab"
                                            aria-selected={isActive}
                                            onClick={() => setActivePreviewId(item.id)}
                                            className={`hero-stage-pill cm-hero__pill ${item.pillClass} ${isActive ? 'is-active' : ''}`}
                                        >
                                            <span className="fw-bold text-dark text-truncate" style={{ fontSize: '0.75rem' }}>
                                                {item.pillTitle}
                                            </span>
                                            <span className="text-muted text-truncate" style={{ fontSize: '0.6875rem' }}>
                                                {item.pillSub}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Synthesized Live Preview Card */}
                            <div className="cm-hero__preview-box hero-stage-snippet" role="tabpanel">
                                <div className="cm-hero__progress-track" aria-hidden="true">
                                    <div className="cm-hero__progress-fill" />
                                </div>
                                <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
                                    <span className={`badge ${activePreview.badgeClass}`} style={{ fontSize: '0.6875rem' }}>
                                        {activePreview.badgeText}
                                    </span>
                                    <span className="text-muted" style={{ fontSize: '0.6875rem' }}>
                                        Live Preview
                                    </span>
                                </div>
                                <div className="fw-bold text-dark small mb-1 text-truncate">
                                    {activePreview.heading}
                                </div>
                                <div className="text-secondary text-truncate" style={{ fontSize: '0.75rem' }}>
                                    {activePreview.detail}
                                </div>
                                {activePreview.progress !== null && (
                                    <div className="w-100 rounded-pill bg-light mt-2" style={{ height: '6px', overflow: 'hidden' }}>
                                        <div
                                            className="h-100 rounded-pill"
                                            style={{
                                                width: `${activePreview.progress}%`,
                                                background: 'linear-gradient(90deg, #0077FE, #712AE2)',
                                            }}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Minimal Scroll-Stage Rail */}
                            <div className="cm-hero__stage-rail w-100" aria-hidden="true">
                                {HERO_ACTS.map((item) => (
                                    <span
                                        key={item.act}
                                        className="cm-hero__stage-step"
                                        data-step={item.act}
                                    >
                                        {item.label}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default HeroSection;
