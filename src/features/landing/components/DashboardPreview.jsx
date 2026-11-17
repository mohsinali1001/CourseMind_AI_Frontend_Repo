export function DashboardPreview() {
    return (
        <section id="preview" className="w-100 py-5 bg-white">
            <div className="container py-lg-4">
                {/* Header */}
                <div className="text-center max-w-3xl mx-auto mb-5" style={{ maxWidth: '700px' }}>
                    <span
                        className="small fw-bold text-uppercase tracking-wider text-primary d-inline-block mb-2"
                        style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}
                    >
                        Live Interface Walkthrough
                    </span>
                    <h2 className="h2 fw-bold text-dark tracking-tight mb-3">
                        Inside the CourseMind AI Student Dashboard
                    </h2>
                    <p className="text-secondary leading-relaxed mb-0">
                        Experience an elevated academic workspace engineered for zero distraction and maximum cognitive throughput.
                    </p>
                </div>

                {/* Photorealistic macOS Application Window */}
                <div className="app-window-frame mx-auto" style={{ maxWidth: '1080px' }}>
                    {/* Topbar with macOS dots and URL pill */}
                    <div className="app-window-topbar">
                        <div className="window-traffic-lights">
                            <span className="dot red" />
                            <span className="dot yellow" />
                            <span className="dot green" />
                        </div>

                        <div className="window-url-pill d-none d-sm-inline-block">
                            coursemind.ai/app/workspace
                        </div>

                        <div className="d-flex align-items-center gap-1 text-muted small" style={{ fontSize: '0.6875rem' }}>
                            <i className="bi bi-shield-lock-fill text-success" />
                            <span className="d-none d-md-inline">Encrypted Academic Cloud</span>
                        </div>
                    </div>

                    {/* Window Interior Grid */}
                    <div className="row g-0">
                        {/* Sidebar Rail (Simulated) */}
                        <div
                            className="col-md-3 d-none d-md-flex flex-column justify-content-between p-3 border-end"
                            style={{ backgroundColor: '#F7F8FC', borderColor: 'rgba(193, 198, 215, 0.4)' }}
                        >
                            <div>
                                {/* Mini Brand */}
                                <div className="d-flex align-items-center gap-2 px-2 mb-4">
                                    <div
                                        className="rounded-2xl d-flex align-items-center justify-content-center text-white fw-bold rounded-2"
                                        style={{ width: '28px', height: '28px', background: 'var(--cm-gradient)', fontSize: '0.8125rem' }}
                                    >
                                        C
                                    </div>
                                    <span className="fw-bold text-dark small">CourseMind</span>
                                </div>

                                {/* Nav Links */}
                                <div className="d-flex flex-column gap-1">
                                    <div className="d-flex align-items-center gap-2.5 px-3 py-2 rounded-2 bg-primary-subtle text-primary fw-semibold small">
                                        <i className="bi bi-grid-1x2-fill" />
                                        <span>Dashboard</span>
                                    </div>
                                    <div className="d-flex align-items-center justify-content-between px-3 py-2 rounded-2 text-secondary small">
                                        <div className="d-flex align-items-center gap-2.5">
                                            <i className="bi bi-journal-bookmark" />
                                            <span>My Courses</span>
                                        </div>
                                        <span className="badge bg-light text-dark border" style={{ fontSize: '0.625rem' }}>4</span>
                                    </div>
                                    <div className="d-flex align-items-center gap-2.5 px-3 py-2 rounded-2 text-secondary small">
                                        <i className="bi bi-card-text" />
                                        <span>Smart Notes</span>
                                    </div>
                                    <div className="d-flex align-items-center gap-2.5 px-3 py-2 rounded-2 text-secondary small">
                                        <i className="bi bi-collection" />
                                        <span>Flashcards</span>
                                    </div>
                                    <div className="d-flex align-items-center gap-2.5 px-3 py-2 rounded-2 text-secondary small">
                                        <i className="bi bi-check2-circle" />
                                        <span>Practice Exams</span>
                                    </div>
                                    <div className="d-flex align-items-center gap-2.5 px-3 py-2 rounded-2 text-secondary small">
                                        <i className="bi bi-graph-up" />
                                        <span>Analytics</span>
                                    </div>
                                </div>
                            </div>

                            {/* Simulated Student Profile */}
                            <div className="p-2.5 rounded-3 bg-white border d-flex align-items-center gap-2 mt-4 shadow-xs">
                                <div
                                    className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
                                    style={{ width: '32px', height: '32px', backgroundColor: '#712ae2', fontSize: '0.75rem' }}
                                >
                                    AC
                                </div>
                                <div className="min-w-0">
                                    <div className="fw-bold text-dark text-truncate" style={{ fontSize: '0.75rem' }}>
                                        Alex Chen
                                    </div>
                                    <div className="text-muted text-truncate" style={{ fontSize: '0.625rem' }}>
                                        3rd Year Bio-Engineering
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Main Dashboard Workspace */}
                        <div className="col-md-9 col-12 p-4 bg-white d-flex flex-column justify-content-between">
                            {/* Inner Header Bar */}
                            <div className="d-flex flex-column flex-sm-row sm:align-items-center justify-content-between gap-3 pb-3 mb-4 border-bottom">
                                <div>
                                    <h4 className="fw-bold text-dark mb-1 fs-6">Fall 2025 Semester Overview</h4>
                                    <p className="text-muted small mb-0" style={{ fontSize: '0.75rem' }}>
                                        Midterm Week 8 of 14 • 84% target pacing
                                    </p>
                                </div>
                                <div className="d-flex align-items-center gap-2">
                                    <span className="btn btn-sm btn-white border text-secondary px-2.5 py-1 small d-inline-flex align-items-center gap-1">
                                        <i className="bi bi-funnel" />
                                        <span>Filter</span>
                                    </span>
                                    <span className="btn btn-sm btn-primary px-3 py-1 small d-inline-flex align-items-center gap-1">
                                        <i className="bi bi-plus-lg" />
                                        <span>Upload Material</span>
                                    </span>
                                </div>
                            </div>

                            {/* 3 Active Course Cards */}
                            <div className="row g-3 mb-4">
                                <div className="col-md-4 col-sm-6">
                                    <div className="p-3 rounded-3 border bg-light h-100 shadow-xs">
                                        <div className="d-flex align-items-center justify-content-between mb-2">
                                            <span className="badge bg-primary-subtle text-primary" style={{ fontSize: '0.6875rem' }}>
                                                CHEM 220
                                            </span>
                                            <span className="fw-bold text-primary small">84%</span>
                                        </div>
                                        <div className="fw-bold text-dark small mb-1 text-truncate">Organic Chemistry II</div>
                                        <div className="text-muted mb-2" style={{ fontSize: '0.6875rem' }}>Exam in 3 days</div>
                                        <div className="w-100 rounded-pill bg-white" style={{ height: '5px', overflow: 'hidden' }}>
                                            <div className="bg-primary h-100 rounded-pill" style={{ width: '84%' }} />
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-4 col-sm-6">
                                    <div className="p-3 rounded-3 border bg-light h-100 shadow-xs">
                                        <div className="d-flex align-items-center justify-content-between mb-2">
                                            <span className="badge bg-secondary-subtle text-secondary" style={{ fontSize: '0.6875rem' }}>
                                                CS 201
                                            </span>
                                            <span className="fw-bold text-secondary small">92%</span>
                                        </div>
                                        <div className="fw-bold text-dark small mb-1 text-truncate">Data Structures &amp; Algo</div>
                                        <div className="text-muted mb-2" style={{ fontSize: '0.6875rem' }}>Exam in 12 days</div>
                                        <div className="w-100 rounded-pill bg-white" style={{ height: '5px', overflow: 'hidden' }}>
                                            <div className="bg-secondary h-100 rounded-pill" style={{ width: '92%' }} />
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-4 col-sm-12">
                                    <div className="p-3 rounded-3 border bg-light h-100 shadow-xs">
                                        <div className="d-flex align-items-center justify-content-between mb-2">
                                            <span
                                                className="badge"
                                                style={{ backgroundColor: 'rgba(177, 0, 119, 0.1)', color: '#b10077', fontSize: '0.6875rem' }}
                                            >
                                                BIO 304
                                            </span>
                                            <span className="fw-bold small" style={{ color: '#b10077' }}>76%</span>
                                        </div>
                                        <div className="fw-bold text-dark small mb-1 text-truncate">Molecular Cell Biology</div>
                                        <div className="text-muted mb-2" style={{ fontSize: '0.6875rem' }}>Exam in 8 days</div>
                                        <div className="w-100 rounded-pill bg-white" style={{ height: '5px', overflow: 'hidden' }}>
                                            <div className="h-100 rounded-pill" style={{ width: '76%', backgroundColor: '#b10077' }} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Active Study Recommendation Banner */}
                            <div
                                className="p-3 rounded-3 border d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-3"
                                style={{ background: 'linear-gradient(90deg, rgba(0, 119, 254, 0.08) 0%, rgba(147, 51, 234, 0.08) 100%)' }}
                            >
                                <div className="d-flex align-items-center gap-3">
                                    <div
                                        className="rounded-3 d-flex align-items-center justify-content-center text-primary bg-white shadow-xs"
                                        style={{ width: '40px', height: '40px', fontSize: '1.25rem' }}
                                    >
                                        <i className="bi bi-rocket-takeoff-fill" />
                                    </div>
                                    <div>
                                        <div className="fw-bold text-dark small">
                                            Recommended: Organic Chemistry Mock Quiz
                                        </div>
                                        <div className="text-secondary" style={{ fontSize: '0.6875rem' }}>
                                            24 AI questions calibrated to Reaction Mechanisms &amp; Synthesis
                                        </div>
                                    </div>
                                </div>

                                <span className="btn btn-sm btn-gradient text-white fw-semibold px-3 py-1.5 rounded-2 shadow-xs whitespace-nowrap">
                                    Start Practice (15 min)
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Subtitle Caption */}
                <p className="text-center text-muted small mt-3 mb-0" style={{ fontSize: '0.75rem' }}>
                    <i className="bi bi-info-circle me-1" />
                    Illustrative interface preview of the CourseMind AI student dashboard and study workflows.
                </p>
            </div>
        </section>
    );
}

export default DashboardPreview;
