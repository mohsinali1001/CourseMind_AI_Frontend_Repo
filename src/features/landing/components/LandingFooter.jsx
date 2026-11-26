import { Link } from 'react-router-dom';
import BrandLogo from '@/components/shared/BrandLogo';
import { ROUTES } from '@/constants/routes';

const CURRENT_YEAR = new Date().getFullYear();

export function LandingFooter() {
    return (
        <footer id="about" className="landing-footer w-100 pt-5 pb-4">
            <div className="container">
                <div className="row g-4 mb-4">
                    {/* Brand Column */}
                    <div className="col-12 col-md-6 col-lg-4">
                        <div className="mb-3">
                            <BrandLogo variant="full" height={32} to={ROUTES.HOME} />
                        </div>
                        <p className="landing-subtext small mb-0" style={{ maxWidth: '300px' }}>
                            Citation-grounded study workspace for university courses.
                        </p>
                    </div>

                    {/* Platform Links */}
                    <div className="col-6 col-md-3 col-lg-2">
                        <h3 className="fw-bold text-dark small text-uppercase mb-3" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                            Explore
                        </h3>
                        <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
                            <li>
                                <a href="#features" className="landing-footer-link">Features</a>
                            </li>
                            <li>
                                <a href="#how-it-works" className="landing-footer-link">How It Works</a>
                            </li>
                            <li>
                                <a href="#preview" className="landing-footer-link">Preview</a>
                            </li>
                        </ul>
                    </div>

                    {/* Study Tools */}
                    <div className="col-6 col-md-3 col-lg-3">
                        <h3 className="fw-bold text-dark small text-uppercase mb-3" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                            Study Tools
                        </h3>
                        <ul className="list-unstyled small d-flex flex-column gap-2 mb-0 text-secondary">
                            <li>RAG Document Hub &amp; Syllabus Tree</li>
                            <li>Past-Paper Archive &amp; AI Chat</li>
                            <li>Practice, Quiz Duel &amp; Study Plan</li>
                        </ul>
                    </div>

                    {/* Account Links */}
                    <div className="col-12 col-md-6 col-lg-3">
                        <h3 className="fw-bold text-dark small text-uppercase mb-3" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>
                            Account
                        </h3>
                        <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
                            <li>
                                <Link to={ROUTES.LOGIN} className="landing-footer-link">Login</Link>
                            </li>
                            <li>
                                <Link to={ROUTES.REGISTER} className="landing-footer-link">Sign Up</Link>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Copyright Row */}
                <div
                    className="pt-3 border-top d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 text-muted small"
                    style={{ borderColor: '#e8eaf2', fontSize: '0.75rem' }}
                >
                    <span>© {CURRENT_YEAR} CourseMind AI.</span>
                    <span>Academic Workspace</span>
                </div>
            </div>
        </footer>
    );
}

export default LandingFooter;
