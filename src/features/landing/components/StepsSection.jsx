export function StepsSection() {
    return (
        <section
            id="how-it-works"
            className="w-100 py-5 bg-white border-top border-bottom"
            style={{ borderColor: '#e8eaf2' }}
        >
            <div className="container py-lg-4">
                {/* Header */}
                <div className="text-center mx-auto mb-5" style={{ maxWidth: '620px' }}>
                    <span className="landing-eyebrow">3-Step Workflow</span>
                    <h2 className="h2 landing-heading mb-2">
                        From Raw PDFs to Exam Readiness in 3 Steps
                    </h2>
                    <p className="landing-subtext mb-0">
                        Upload your course files once and let CourseMind structure your exam prep.
                    </p>
                </div>

                {/* 3 Visual Step Cards */}
                <div className="steps-visual-grid">
                    {/* Step 01 */}
                    <div className="step-visual-card">
                        <div className="step-visual-graphic">
                            <div className="w-100 d-flex flex-column gap-2">
                                <div className="bg-white p-2 px-3 rounded-2 border d-flex align-items-center justify-content-between small">
                                    <span className="fw-semibold text-dark text-truncate">Syllabus.pdf</span>
                                    <span className="badge bg-primary-subtle text-primary">Chunks Ready</span>
                                </div>
                                <div className="bg-white p-2 px-3 rounded-2 border d-flex align-items-center justify-content-between small">
                                    <span className="fw-semibold text-dark text-truncate">Lectures.pdf</span>
                                    <span className="badge bg-primary-subtle text-primary">Indexed</span>
                                </div>
                                <div className="bg-white p-2 px-3 rounded-2 border d-flex align-items-center justify-content-between small">
                                    <span className="fw-semibold text-dark text-truncate">PastPaper_2024.pdf</span>
                                    <span className="badge bg-success-subtle text-success">Parsed</span>
                                </div>
                            </div>
                        </div>
                        <div className="step-visual-body">
                            <span
                                className="step-number-badge"
                                style={{ background: 'linear-gradient(135deg, #0077FE, #6366F1)' }}
                            >
                                01
                            </span>
                            <h3 className="h6 fw-bold text-dark mb-0 mt-1">Upload Course PDFs</h3>
                            <p className="landing-subtext small mb-0">
                                Syllabus, lecture slides, and past papers indexed into chunks.
                            </p>
                        </div>
                    </div>

                    {/* Step 02 */}
                    <div className="step-visual-card">
                        <div className="step-visual-graphic">
                            <div className="w-100 d-flex flex-column gap-2">
                                <div className="bg-white p-2 px-3 rounded-2 border d-flex align-items-center justify-content-between small">
                                    <span className="fw-semibold text-dark text-truncate">Unit 2: Adversarial Search</span>
                                    <span className="badge bg-success-subtle text-success">Confirmed</span>
                                </div>
                                <div className="bg-white p-2 px-3 rounded-2 border d-flex align-items-center justify-content-between small">
                                    <span className="fw-semibold text-dark text-truncate">Q2(b): Alpha-Beta Cutoff</span>
                                    <span className="badge bg-success-subtle text-success">Confirmed</span>
                                </div>
                                <div className="bg-white p-2 px-3 rounded-2 border d-flex align-items-center justify-content-between small">
                                    <span className="fw-semibold text-dark text-truncate">Prerequisite Link</span>
                                    <span className="badge bg-secondary-subtle text-secondary">Mapped</span>
                                </div>
                            </div>
                        </div>
                        <div className="step-visual-body">
                            <span
                                className="step-number-badge"
                                style={{ background: 'linear-gradient(135deg, #6366F1, #712AE2)' }}
                            >
                                02
                            </span>
                            <h3 className="h6 fw-bold text-dark mb-0 mt-1">Verify Extracted Topics</h3>
                            <p className="landing-subtext small mb-0">
                                Confirm AI-extracted syllabus nodes and past exam questions.
                            </p>
                        </div>
                    </div>

                    {/* Step 03 */}
                    <div className="step-visual-card">
                        <div className="step-visual-graphic">
                            <div className="w-100 bg-white p-3 rounded-3 border d-flex align-items-center gap-3">
                                <div
                                    className="position-relative d-flex align-items-center justify-content-center flex-shrink-0"
                                    style={{ width: '56px', height: '56px' }}
                                >
                                    <svg viewBox="0 0 36 36" style={{ width: '56px', height: '56px', transform: 'rotate(-90deg)' }} aria-hidden="true">
                                        <circle cx="18" cy="18" r="14" fill="none" stroke="#EDECFF" strokeWidth="3.5" />
                                        <circle
                                            cx="18"
                                            cy="18"
                                            r="14"
                                            fill="none"
                                            stroke="#0077FE"
                                            strokeWidth="3.5"
                                            strokeDasharray="85, 100"
                                            strokeLinecap="round"
                                        />
                                    </svg>
                                    <span className="position-absolute fw-bold text-dark" style={{ fontSize: '0.75rem' }}>
                                        85%
                                    </span>
                                </div>
                                <div className="min-w-0 flex-grow-1">
                                    <div className="fw-bold text-dark small mb-1 text-truncate">Weak Topic Priority</div>
                                    <div className="w-100 rounded-pill bg-light" style={{ height: '6px', overflow: 'hidden' }}>
                                        <div className="bg-primary h-100 rounded-pill" style={{ width: '68%' }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="step-visual-body">
                            <span
                                className="step-number-badge"
                                style={{ background: 'linear-gradient(135deg, #712AE2, #B10077)' }}
                            >
                                03
                            </span>
                            <h3 className="h6 fw-bold text-dark mb-0 mt-1">Practice &amp; Track Gaps</h3>
                            <p className="landing-subtext small mb-0">
                                Drill weak topics with score rings and priority bars.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default StepsSection;
