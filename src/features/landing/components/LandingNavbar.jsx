import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { ROUTES, getHomeRoute } from '@/constants/routes';
import logoFull from '@/assets/images/logo-full.png';

export function LandingNavbar() {
    const { user, isAuthenticated } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const homeRoute = getHomeRoute(user?.role);

    const toggleMenu = () => setIsMenuOpen((prev) => !prev);
    const closeMenu = () => setIsMenuOpen(false);

    return (
        <header className="landing-navbar sticky-top">
            <div className="container h-100 d-flex align-items-center justify-content-between">
                {/* Brand Logo */}
                <Link
                    to={ROUTES.HOME}
                    className="d-flex align-items-center text-decoration-none"
                    onClick={closeMenu}
                >
                    <img
                        src={logoFull}
                        alt="CourseMind AI"
                        height="38"
                        className="d-inline-block align-middle me-2"
                        onError={(e) => {
                            // Graceful fallback if image fails to render
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling?.classList.remove('d-none');
                        }}
                    />
                    <span className="fw-bold fs-5 text-dark tracking-tight d-none">
                        CourseMind <span className="text-gradient">AI</span>
                    </span>
                </Link>

                {/* Desktop Section Links */}
                <nav className="d-none d-md-flex align-items-center gap-2">
                    <a href="#features" className="nav-link">
                        Features
                    </a>
                    <a href="#how-it-works" className="nav-link">
                        How It Works
                    </a>
                    <a href="#preview" className="nav-link">
                        Preview
                    </a>
                    <a href="#about" className="nav-link">
                        About
                    </a>
                </nav>

                {/* Right Action Area */}
                <div className="d-none d-md-flex align-items-center gap-3">
                    {isAuthenticated ? (
                        <div className="d-flex align-items-center gap-2">
                            <Link
                                to={homeRoute}
                                className="btn btn-gradient text-white fw-semibold px-3 py-2 rounded-3 shadow-sm d-inline-flex align-items-center gap-2"
                            >
                                <span>Go to Dashboard</span>
                                <i className="bi bi-arrow-right" />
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
                                className="btn btn-gradient text-white fw-semibold px-3 py-2 rounded-3 shadow-sm d-inline-flex align-items-center gap-2"
                            >
                                <span>Get Started Free</span>
                                <i className="bi bi-arrow-right" />
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Toggle Button */}
                <button
                    className="btn btn-ghost d-md-none p-2 text-dark"
                    type="button"
                    onClick={toggleMenu}
                    aria-label="Toggle navigation menu"
                    aria-expanded={isMenuOpen}
                >
                    <i className={`bi ${isMenuOpen ? 'bi-x-lg' : 'bi-list'} fs-4`} />
                </button>
            </div>

            {/* Mobile Dropdown Menu */}
            {isMenuOpen && (
                <div className="d-md-none bg-white border-bottom shadow-sm px-4 py-3 position-absolute top-100 start-0 w-100">
                    <nav className="d-flex flex-column gap-2 mb-3">
                        <a
                            href="#features"
                            className="nav-link text-dark py-2 border-bottom"
                            onClick={closeMenu}
                        >
                            <i className="bi bi-stars me-2 text-primary" />
                            Features
                        </a>
                        <a
                            href="#how-it-works"
                            className="nav-link text-dark py-2 border-bottom"
                            onClick={closeMenu}
                        >
                            <i className="bi bi-arrow-repeat me-2 text-secondary" />
                            How It Works
                        </a>
                        <a
                            href="#preview"
                            className="nav-link text-dark py-2 border-bottom"
                            onClick={closeMenu}
                        >
                            <i className="bi bi-laptop me-2 text-info" />
                            Product Preview
                        </a>
                        <a
                            href="#about"
                            className="nav-link text-dark py-2"
                            onClick={closeMenu}
                        >
                            <i className="bi bi-info-circle me-2 text-muted" />
                            About
                        </a>
                    </nav>
                    <div className="pt-2 border-top d-flex flex-column gap-2">
                        {isAuthenticated ? (
                            <Link
                                to={homeRoute}
                                className="btn btn-gradient text-white w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                                onClick={closeMenu}
                            >
                                <span>Go to Dashboard</span>
                                <i className="bi bi-arrow-right" />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    to={ROUTES.LOGIN}
                                    className="btn btn-white w-100 py-2 text-center"
                                    onClick={closeMenu}
                                >
                                    Login
                                </Link>
                                <Link
                                    to={ROUTES.REGISTER}
                                    className="btn btn-gradient text-white w-100 py-2 text-center d-flex align-items-center justify-content-center gap-2"
                                    onClick={closeMenu}
                                >
                                    <span>Get Started Free</span>
                                    <i className="bi bi-arrow-right" />
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}

export default LandingNavbar;
