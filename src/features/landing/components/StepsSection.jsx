export function StepsSection() {
    return (
        <section
            id="how-it-works"
            className="w-100 py-5 bg-light border-top border-bottom"
            style={{ borderColor: 'rgba(193, 198, 215, 0.4)' }}
        >
            <div className="container py-lg-4">
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto mb-5" style={{ maxWidth: '640px' }}>
                    <span
                        className="small fw-bold text-uppercase tracking-wider text-primary d-inline-block mb-2"
                        style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}
                    >
                        Streamlined Momentum
                    </span>
                    <h2 className="h2 fw-bold text-dark tracking-tight mb-3">
                        How It Works in 3 Simple Steps
                    </h2>
                    <p className="text-secondary leading-relaxed mb-0">
                        From first-day syllabus to final exam A-grade with minimal configuration.
                    </p>
                </div>

                {/* 3 Step Cards */}
                <div className="row g-4 row-cols-1 row-cols-md-3">
                    {/* Step 1 */}
                    <div className="col d-flex">
                        <div className="card p-4 rounded-4 border w-100 d-flex flex-column justify-content-between shadow-xs bg-white">
                            <div>
                                <div className="d-flex align-items-center justify-content-between mb-4">
                                    <span
                                        className="step-number-badge"
                                        style={{ background: 'linear-gradient(135deg, #0077FE, #6366F1)' }}
                                    >
                                        01
                                    </span>
                                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">
                                        Initial Setup
                                    </span>
                                </div>
                                <h3 className="h5 fw-bold text-dark mb-2">Create Your Course</h3>
                                <p className="text-secondary small leading-relaxed mb-4">
                                    Add your academic modules, insert exam dates, and define your target GPA goals. CourseMind automatically builds your study timeline.
                                </p>
                            </div>

                            <div className="p-3 bg-light rounded-3 border d-flex align-items-center gap-3">
                                <i className="bi bi-calendar-event text-primary fs-5" />
                                <div className="small">
                                    <div className="fw-bold text-dark">Fall Semester Calendar</div>
                                    <div className="text-muted" style={{ fontSize: '0.6875rem' }}>
                                        4 courses • 2 midterm dates set
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Step 2 */}
                    <div className="col d-flex">
                        <div className="card p-4 rounded-4 border w-100 d-flex flex-column justify-content-between shadow-xs bg-white">
                            <div>
                                <div className="d-flex align-items-center justify-content-between mb-4">
                                    <span
                                        className="step-number-badge"
                                        style={{ background: 'linear-gradient(135deg, #6366F1, #9333EA)' }}
                                    >
                                        02
                                    </span>
                                    <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle px-2 py-1">
                                        Workspace Structure
                                    </span>
                                </div>
                                <h3 className="h5 fw-bold text-dark mb-2">Organize Your Workspace</h3>
                                <p className="text-secondary small leading-relaxed mb-4">
                                    Structure syllabus topics, lecture materials, past papers, and preparation goals in a centralized, intuitive course hub.
                                </p>
                            </div>

                            <div className="p-3 bg-light rounded-3 border d-flex align-items-center gap-3">
                                <i className="bi bi-folder2-open text-secondary fs-5" />
                                <div className="small">
                                    <div className="fw-bold text-dark">Course Materials Ready</div>
                                    <div className="text-muted" style={{ fontSize: '0.6875rem' }}>
                                        Syllabus, notes &amp; documents indexed
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Step 3 */}
                    <div className="col d-flex">
                        <div className="card p-4 rounded-4 border w-100 d-flex flex-column justify-content-between shadow-xs bg-white">
                            <div>
                                <div className="d-flex align-items-center justify-content-between mb-4">
                                    <span
                                        className="step-number-badge"
                                        style={{ background: 'linear-gradient(135deg, #9333EA, #E11499)' }}
                                    >
                                        03
                                    </span>
                                    <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1">
                                        Active Mastery
                                    </span>
                                </div>
                                <h3 className="h5 fw-bold text-dark mb-2">Study &amp; Improve</h3>
                                <p className="text-secondary small leading-relaxed mb-4">
                                    Practice active recall with generated flashcards, take real-time timed mock exams, and close knowledge gaps with surgical precision.
                                </p>
                            </div>

                            <div className="p-3 bg-light rounded-3 border d-flex align-items-center gap-3">
                                <i className="bi bi-award text-danger fs-5" />
                                <div className="small">
                                    <div className="fw-bold text-dark">Target Ready</div>
                                    <div className="text-muted" style={{ fontSize: '0.6875rem' }}>
                                        Predicted Score: 92% (A Grade)
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default StepsSection;
