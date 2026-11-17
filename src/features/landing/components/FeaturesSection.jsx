export function FeaturesSection() {
    return (
        <section id="features" className="w-100 py-5 bg-white">
            <div className="container py-lg-4">
                {/* Section Header */}
                <div className="d-flex flex-column flex-md-row md:align-items-end justify-content-between mb-5 gap-3">
                    <div>
                        <span
                            className="small fw-bold text-uppercase tracking-wider text-secondary d-inline-block mb-2"
                            style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}
                        >
                            Comprehensive Capability
                        </span>
                        <h2 className="h2 fw-bold text-dark tracking-tight mb-0">
                            Everything You Need to Master Your Courses
                        </h2>
                    </div>
                    <p className="text-secondary mb-0" style={{ maxWidth: '440px', lineHeight: 1.5 }}>
                        A coherent suite of AI tools designed specifically for academic depth, replacing 5 disconnected single-purpose student apps.
                    </p>
                </div>

                {/* 2x2 Feature Grid */}
                <div className="row g-4 row-cols-1 row-cols-lg-2">
                    {/* Card 1: Smart Course Management */}
                    <div className="col d-flex">
                        <div className="card p-4 rounded-4 border w-100 d-flex flex-column justify-content-between shadow-xs">
                            <div className="mb-4">
                                <div className="d-flex align-items-center justify-content-between mb-3">
                                    <div
                                        className="rounded-3 d-inline-flex align-items-center justify-content-center bg-primary-subtle text-primary"
                                        style={{ width: '48px', height: '48px', fontSize: '1.35rem' }}
                                    >
                                        <i className="bi bi-folder2-open" />
                                    </div>
                                    <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">
                                        <i className="bi bi-check-circle-fill me-1" />
                                        Available Now
                                    </span>
                                </div>
                                <h3 className="h5 fw-bold text-dark mb-2">Smart Course Management</h3>
                                <p className="text-secondary small leading-relaxed mb-0">
                                    Organize academic courses, subjects, and related materials in one centralized, search-indexed hub. Maintain syllabi, milestones, and grading rubrics seamlessly.
                                </p>
                            </div>

                            {/* Micro-UI: Course Directory Preview */}
                            <div className="p-3 rounded-3 bg-light border space-y-2" style={{ borderColor: 'rgba(193, 198, 215, 0.5)' }}>
                                <div className="d-flex align-items-center justify-content-between small text-muted fw-bold px-1 mb-2" style={{ fontSize: '0.6875rem' }}>
                                    <span>COURSE &amp; CODE</span>
                                    <span>SEMESTER CADENCE</span>
                                </div>
                                <div className="d-flex align-items-center justify-content-between bg-white p-2 px-3 rounded-2 border mb-2 shadow-xs">
                                    <div className="d-flex align-items-center gap-2">
                                        <span className="rounded-circle bg-primary d-inline-block" style={{ width: '8px', height: '8px' }} />
                                        <span className="small fw-bold text-dark">BIO 304 • Molecular Genetics</span>
                                    </div>
                                    <span className="badge bg-primary-subtle text-primary small">14 Lectures</span>
                                </div>
                                <div className="d-flex align-items-center justify-content-between bg-white p-2 px-3 rounded-2 border mb-2 shadow-xs">
                                    <div className="d-flex align-items-center gap-2">
                                        <span className="rounded-circle bg-secondary d-inline-block" style={{ width: '8px', height: '8px' }} />
                                        <span className="small fw-bold text-dark">CS 201 • Data Structures</span>
                                    </div>
                                    <span className="badge bg-secondary-subtle text-secondary small">Next Exam in 6d</span>
                                </div>
                                <div className="d-flex align-items-center justify-content-between bg-white p-2 px-3 rounded-2 border shadow-xs">
                                    <div className="d-flex align-items-center gap-2">
                                        <span className="rounded-circle d-inline-block" style={{ width: '8px', height: '8px', backgroundColor: '#b10077' }} />
                                        <span className="small fw-bold text-dark">ECON 101 • Macroeconomics</span>
                                    </div>
                                    <span className="badge bg-light text-dark border small">22 Notes</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Academic Study Workspace */}
                    <div className="col d-flex">
                        <div className="card p-4 rounded-4 border w-100 d-flex flex-column justify-content-between shadow-xs">
                            <div className="mb-4">
                                <div className="d-flex align-items-center justify-content-between mb-3">
                                    <div
                                        className="rounded-3 d-inline-flex align-items-center justify-content-center text-secondary"
                                        style={{ width: '48px', height: '48px', fontSize: '1.35rem', backgroundColor: 'rgba(113, 42, 226, 0.12)' }}
                                    >
                                        <i className="bi bi-grid-1x2" />
                                    </div>
                                    <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">
                                        <i className="bi bi-check-circle-fill me-1" />
                                        Available Now
                                    </span>
                                </div>
                                <h3 className="h5 fw-bold text-dark mb-2">Individual Course Workspace</h3>
                                <p className="text-secondary small leading-relaxed mb-0">
                                    Dedicated workspace for each course with tabbed access to study materials, syllabus breakdown, document archives, and upcoming deadlines.
                                </p>
                            </div>

                            {/* Micro-UI: Workspace Navigation Tabs */}
                            <div className="p-3 rounded-3 bg-light border" style={{ borderColor: 'rgba(193, 198, 215, 0.5)' }}>
                                <div className="d-flex align-items-center justify-content-between mb-3">
                                    <div className="d-flex align-items-center gap-2">
                                        <i className="bi bi-journal-code text-primary fs-6" />
                                        <span className="small fw-bold text-dark">CS 201 Workspace</span>
                                    </div>
                                    <span className="badge bg-white text-muted border small">Fall 2025</span>
                                </div>
                                <div className="d-flex flex-wrap gap-2 mb-3">
                                    <span className="badge bg-primary text-white px-2 py-1 rounded-2">
                                        <i className="bi bi-files me-1" /> Materials
                                    </span>
                                    <span className="badge bg-white text-dark border px-2 py-1 rounded-2">
                                        <i className="bi bi-robot me-1 text-primary" /> AI Assistant
                                    </span>
                                    <span className="badge bg-white text-dark border px-2 py-1 rounded-2">
                                        <i className="bi bi-card-checklist me-1 text-secondary" /> Syllabus
                                    </span>
                                    <span className="badge bg-white text-dark border px-2 py-1 rounded-2">
                                        <i className="bi bi-file-earmark-text me-1 text-info" /> Past Papers
                                    </span>
                                </div>
                                <div className="bg-white p-2.5 rounded-2 border shadow-xs d-flex align-items-center justify-content-between small">
                                    <span className="text-secondary">4 Academic Modules Configured</span>
                                    <span className="text-success fw-bold">Active Workspace</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Card 3: AI Document Processing & Synthesis */}
                    <div className="col d-flex">
                        <div className="card p-4 rounded-4 border w-100 d-flex flex-column justify-content-between shadow-xs">
                            <div className="mb-4">
                                <div className="d-flex align-items-center justify-content-between mb-3">
                                    <div
                                        className="rounded-3 d-inline-flex align-items-center justify-content-center text-info"
                                        style={{ width: '48px', height: '48px', fontSize: '1.35rem', backgroundColor: 'rgba(13, 202, 240, 0.12)' }}
                                    >
                                        <i className="bi bi-file-earmark-pdf" />
                                    </div>
                                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">
                                        <i className="bi bi-clock-history me-1" />
                                        Week 2 Planned
                                    </span>
                                </div>
                                <h3 className="h5 fw-bold text-dark mb-2">AI Document Processing</h3>
                                <p className="text-secondary small leading-relaxed mb-0">
                                    Upload dense lecture slides, professor handouts, and lengthy textbooks. The neural parser extracts concepts, defines terms, and creates interactive chapter breakdowns.
                                </p>
                            </div>

                            {/* Micro-UI: Synthesis Transformation Window */}
                            <div className="p-3 rounded-3 bg-light border" style={{ borderColor: 'rgba(193, 198, 215, 0.5)' }}>
                                <div className="d-flex align-items-center justify-content-between mb-2">
                                    <div className="d-flex align-items-center gap-2">
                                        <i className="bi bi-file-earmark-pdf text-danger" />
                                        <span className="small fw-bold text-dark text-truncate" style={{ maxWidth: '200px' }}>
                                            Slide_Set_08_EnzymeKinetics.pdf
                                        </span>
                                    </div>
                                    <span className="badge bg-success-subtle text-success small">Processed</span>
                                </div>
                                <div
                                    className="bg-white p-3 rounded-2 border shadow-xs"
                                    style={{ borderLeft: '4px solid #712ae2' }}
                                >
                                    <div className="d-flex align-items-center justify-content-between mb-1">
                                        <span className="text-uppercase fw-bold text-secondary" style={{ fontSize: '0.6875rem' }}>
                                            Key Core Takeaway
                                        </span>
                                        <span className="text-muted" style={{ fontSize: '0.625rem' }}>Slides 14–22</span>
                                    </div>
                                    <p className="small text-dark mb-0 leading-normal" style={{ fontSize: '0.75rem' }}>
                                        Michaelis-Menten kinetics describe the rate of enzymatic reactions by relating reaction rate to substrate concentration. Km indicates binding affinity.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Smart Practice & Learning Analytics */}
                    <div className="col d-flex">
                        <div className="card p-4 rounded-4 border w-100 d-flex flex-column justify-content-between shadow-xs">
                            <div className="mb-4">
                                <div className="d-flex align-items-center justify-content-between mb-3">
                                    <div
                                        className="rounded-3 d-inline-flex align-items-center justify-content-center text-warning"
                                        style={{ width: '48px', height: '48px', fontSize: '1.35rem', backgroundColor: 'rgba(255, 193, 7, 0.15)' }}
                                    >
                                        <i className="bi bi-check2-square" />
                                    </div>
                                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">
                                        <i className="bi bi-clock-history me-1" />
                                        Week 3 Planned
                                    </span>
                                </div>
                                <h3 className="h5 fw-bold text-dark mb-2">Smart Practice &amp; Topic Heatmaps</h3>
                                <p className="text-secondary small leading-relaxed mb-0">
                                    Generate syllabus-calibrated exam questions and smart flashcards with dynamic rationale. System adjusts difficulty dynamically based on your answered confidence.
                                </p>
                            </div>

                            {/* Micro-UI: Active Recall Quiz Preview */}
                            <div className="p-3 rounded-3 bg-light border" style={{ borderColor: 'rgba(193, 198, 215, 0.5)' }}>
                                <div className="d-flex align-items-center justify-content-between mb-2">
                                    <span className="small fw-bold text-dark">Question 4 of 20 • Adaptive MCQ</span>
                                    <span className="badge bg-danger-subtle text-danger small">Hard</span>
                                </div>
                                <p className="small fw-semibold text-dark mb-2" style={{ fontSize: '0.8125rem' }}>
                                    Which factor triggers the initiation of long-term potentiation (LTP)?
                                </p>
                                <div className="space-y-1">
                                    <div className="p-2 rounded-2 bg-white border small text-secondary d-flex align-items-center justify-content-between mb-1">
                                        <span>A) Hyperpolarization of the axon</span>
                                        <i className="bi bi-circle text-muted" />
                                    </div>
                                    <div className="p-2 rounded-2 bg-success-subtle border border-success-subtle small text-success fw-semibold d-flex align-items-center justify-content-between">
                                        <span>B) Calcium influx through NMDA receptors</span>
                                        <i className="bi bi-check-circle-fill text-success" />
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

export default FeaturesSection;
