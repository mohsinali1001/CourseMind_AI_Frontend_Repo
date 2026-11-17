import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import logoFull from '@/assets/images/logo-full.png';

const CURRENT_YEAR = new Date().getFullYear();

export function LandingFooter() {
    return (
        <footer
            id="about"
            className="w-100 pt-5 pb-4 border-top"
            style={{ backgroundColor: '#F7F8FC', borderColor: 'rgba(193, 198, 215, 0.4)' }}
        >
            <div className="container">
                <div className="row g-4 mb-5">
                    {/* Brand & Mission Column */}
                    <div className="col-lg-4 col-md-6">
                        <Link to={ROUTES.HOME} className="d-inline-block mb-3 text-decoration-none">
                            <img
                                src={logoFull}
                                alt="CourseMind AI"
                                height="34"
                                className="d-block"
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    e.currentTarget.nextElementSibling?.classList.remove('d-none');
                                }}
                            />
                            <span className="fw-bold fs-5 text-dark d-none">
                                CourseMind <span className="text-gradient">AI</span>
                            </span>
                        </Link>
                        <p className="text-secondary small leading-relaxed pe-lg-4 mb-3" style={{ maxWidth: '340px' }}>
                            Empowering ambitious university students and academic learners with structured course organization, cognitive synthesis, and AI-assisted mastery.
                        </p>
                        <div className="d-flex align-items-center gap-3 text-secondary">
                            <span className="badge bg-white border text-secondary px-2.5 py-1 small">
                                <i className="bi bi-shield-check text-success me-1" />
                                FERPA &amp; Academic Integrity Compliant
                            </span>
                        </div>
                    </div>

                    {/* Column 2: Platform */}
                    <div className="col-lg-2 col-md-3 col-6">
                        <h6 className="fw-bold text-dark small text-uppercase tracking-wider mb-3" style={{ fontSize: '0.75rem' }}>
                            Platform
                        </h6>
                        <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
                            <li>
                                <a href="#features" className="text-decoration-none text-secondary hover-primary">
                                    Features Overview
                                </a>
                            </li>
                            <li>
                                <a href="#how-it-works" className="text-decoration-none text-secondary hover-primary">
                                    How It Works
                                </a>
                            </li>
                            <li>
                                <a href="#preview" className="text-decoration-none text-secondary hover-primary">
                                    Dashboard Preview
                                </a>
                            </li>
                            <li>
                                <Link to={ROUTES.COURSES} className="text-decoration-none text-secondary hover-primary">
                                    Course Directory
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Academic Workspace */}
                    <div className="col-lg-3 col-md-3 col-6">
                        <h6 className="fw-bold text-dark small text-uppercase tracking-wider mb-3" style={{ fontSize: '0.75rem' }}>
                            Workspace
                        </h6>
                        <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
                            <li>
                                <span className="text-secondary">Smart Course Management</span>
                            </li>
                            <li>
                                <span className="text-secondary">Study Materials &amp; Syllabi</span>
                            </li>
                            <li>
                                <span className="text-secondary d-inline-flex align-items-center gap-1">
                                    <span>AI Document Parsing</span>
                                    <span className="badge bg-light text-muted border px-1" style={{ fontSize: '0.625rem' }}>W2</span>
                                </span>
                            </li>
                            <li>
                                <span className="text-secondary d-inline-flex align-items-center gap-1">
                                    <span>Adaptive Practice Engine</span>
                                    <span className="badge bg-light text-muted border px-1" style={{ fontSize: '0.625rem' }}>W3</span>
                                </span>
                            </li>
                        </ul>
                    </div>

                    {/* Column 4: Account & Access */}
                    <div className="col-lg-3 col-md-6 col-12">
                        <h6 className="fw-bold text-dark small text-uppercase tracking-wider mb-3" style={{ fontSize: '0.75rem' }}>
                            Account &amp; Access
                        </h6>
                        <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
                            <li>
                                <Link to={ROUTES.LOGIN} className="text-decoration-none text-secondary hover-primary">
                                    Student Portal Login
                                </Link>
                            </li>
                            <li>
                                <Link to={ROUTES.REGISTER} className="text-decoration-none text-secondary hover-primary">
                                    Create Free Student Account
                                </Link>
                            </li>
                            <li>
                                <a href="#features" className="text-decoration-none text-secondary hover-primary">
                                    Supported Curriculums
                                </a>
                            </li>
                            <li>
                                <a href="#preview" className="text-decoration-none text-secondary hover-primary">
                                    Interactive Demo
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Copyright and Legal Row */}
                <div
                    className="pt-4 border-top d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 text-muted small"
                    style={{ borderColor: 'rgba(193, 198, 215, 0.4)', fontSize: '0.75rem' }}
                >
                    <div>
                        © {CURRENT_YEAR} CourseMind AI Inc. Engineered for academic excellence. All rights reserved.
                    </div>
                    <div className="d-flex align-items-center gap-4">
                        <a href="#about" className="text-decoration-none text-muted">
                            Privacy Policy
                        </a>
                        <a href="#about" className="text-decoration-none text-muted">
                            Terms of Service
                        </a>
                        <a href="#about" className="text-decoration-none text-muted">
                            Academic Integrity
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default LandingFooter;
