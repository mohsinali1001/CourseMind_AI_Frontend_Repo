import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import BrandLogo from '@/components/shared/BrandLogo';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ROUTES, getHomeRoute } from '@/constants/routes';

const NAV_SECTIONS = [
    { id: 'features', label: 'Features', icon: 'bi-stars' },
    { id: 'how-it-works', label: 'How It Works', icon: 'bi-arrow-repeat' },
    { id: 'preview', label: 'Preview', icon: 'bi-laptop' },
    { id: 'about', label: 'About', icon: 'bi-info-circle' },
];

export function LandingNavbar() {
    const { user, isAuthenticated } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState('features');
    const homeRoute = getHomeRoute(user?.role);

    const openMenu = () => setIsMenuOpen(true);
    const closeMenu = () => setIsMenuOpen(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 16);

            // Fallback when scrolled to the bottom of the page so "About" highlights reliably
            const nearBottom =
                window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
            if (nearBottom) {
                setActiveSection('about');
            }
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        if (typeof IntersectionObserver === 'undefined') return undefined;

        const elements = NAV_SECTIONS.map((sec) => document.getElementById(sec.id)).filter(Boolean);
        if (elements.length === 0) return undefined;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
                if (visible.length > 0) {
                    setActiveSection(visible[0].target.id);
                }
            },
            {
                rootMargin: '-22% 0px -55% 0px',
                threshold: [0.1, 0.25, 0.5],
            },
        );

        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    return (
        <>
            <header className={`landing-navbar ${isScrolled ? 'is-scrolled' : ''}`}>
                <div className="container cm-landing-nav__inner">
                    {/* Brand Logo */}
                    <div className="cm-landing-nav__brand d-flex align-items-center flex-shrink-0" onClick={closeMenu}>
                        <BrandLogo variant="full" height={34} to={ROUTES.HOME} />
                    </div>

                    {/* Desktop Center Pill Navigation (>= 992px) */}
                    <nav className="cm-landing-nav__links landing-nav-pills d-none d-lg-inline-flex" aria-label="Primary sections">
                        {NAV_SECTIONS.map((item) => (
                            <a
                                key={item.id}
                                href={`#${item.id}`}
                                onClick={() => setActiveSection(item.id)}
                                className={`landing-nav-link ${activeSection === item.id ? 'is-active' : ''}`}
                            >
                                {item.label}
                            </a>
                        ))}
                    </nav>

                    {/* Desktop Right Action Area (>= 992px) */}
                    <div className="cm-landing-nav__actions d-none d-lg-flex align-items-center gap-2 flex-shrink-0">
                        {isAuthenticated ? (
                            <div className="d-flex align-items-center gap-2">
                                <Link
                                    to={homeRoute}
                                    className="btn btn-gradient text-white fw-semibold px-3 py-2 rounded-3 shadow-sm landing-nav-cta"
                                >
                                    <span>Go to Dashboard</span>
                                    <i className="bi bi-arrow-right" aria-hidden="true" />
                                </Link>
                                <div
                                    className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold shadow-xs ms-1"
                                    style={{
                                        width: '36px',
                                        height: '36px',
                                        background: 'var(--cm-gradient)',
                                        fontSize: '0.8125rem',
                                        flexShrink: 0,
                                    }}
                                    title={user?.name || user?.email}
                                >
                                    {(user?.name || user?.email || 'U').charAt(0).toUpperCase()}
                                </div>
                            </div>
                        ) : (
                            <>
                                <Link
                                    to={ROUTES.LOGIN}
                                    className="btn btn-ghost fw-semibold text-secondary px-3 py-2"
                                >
                                    Login
                                </Link>
                                <Link
                                    to={ROUTES.REGISTER}
                                    className="btn btn-gradient text-white fw-semibold px-3 py-2 rounded-3 shadow-sm landing-nav-cta"
                                >
                                    <span>Get Started Free</span>
                                    <i className="bi bi-arrow-right" aria-hidden="true" />
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Hamburger Toggle (< 992px) */}
                    <button
                        className="landing-mobile-toggle d-lg-none"
                        type="button"
                        onClick={openMenu}
                        aria-label="Open navigation menu"
                        aria-expanded={isMenuOpen}
                        aria-controls="landing-mobile-drawer"
                    >
                        <i className="bi bi-list fs-4" aria-hidden="true" />
                    </button>
                </div>
            </header>

            {/* Mobile Drawer (< 992px) */}
            <Offcanvas
                id="landing-mobile-drawer"
                show={isMenuOpen}
                onHide={closeMenu}
                placement="end"
                className="landing-mobile-drawer d-lg-none"
            >
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title className="d-flex align-items-center">
                        <BrandLogo variant="full" height={30} to={ROUTES.HOME} />
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body className="d-flex flex-column justify-content-between">
                    <nav className="d-flex flex-column gap-1" aria-label="Mobile navigation">
                        {NAV_SECTIONS.map((item) => (
                            <a
                                key={item.id}
                                href={`#${item.id}`}
                                className={`landing-drawer-link ${activeSection === item.id ? 'is-active' : ''}`}
                                onClick={() => {
                                    setActiveSection(item.id);
                                    closeMenu();
                                }}
                            >
                                <i className={`bi ${item.icon}`} aria-hidden="true" />
                                <span>{item.label}</span>
                            </a>
                        ))}
                    </nav>

                    <div className="pt-3 mt-4 border-top d-flex flex-column gap-2">
                        {isAuthenticated ? (
                            <Link
                                to={homeRoute}
                                className="btn btn-gradient text-white w-100 py-2 rounded-3 landing-nav-cta fw-semibold"
                                onClick={closeMenu}
                            >
                                <span>Go to Dashboard</span>
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    to={ROUTES.LOGIN}
                                    className="btn btn-white border w-100 py-2 rounded-3 fw-semibold text-dark text-center"
                                    onClick={closeMenu}
                                >
                                    Login
                                </Link>
                                <Link
                                    to={ROUTES.REGISTER}
                                    className="btn btn-gradient text-white w-100 py-2 rounded-3 landing-nav-cta fw-semibold"
                                    onClick={closeMenu}
                                >
                                    <span>Get Started Free</span>
                                    <i className="bi bi-arrow-right" aria-hidden="true" />
                                </Link>
                            </>
                        )}
                    </div>
                </Offcanvas.Body>
            </Offcanvas>
        </>
    );
}

export default LandingNavbar;
