export function ProblemSection() {
    return (
        <section className="w-100 py-5 bg-white border-top border-bottom" style={{ borderColor: '#e8eaf2' }}>
            <div className="container py-lg-4">
                {/* Header */}
                <div className="text-center mx-auto mb-5" style={{ maxWidth: '620px' }}>
                    <span className="landing-eyebrow">Why CourseMind</span>
                    <h2 className="h2 landing-heading mb-2">
                        From Scattered Study to Exam Clarity
                    </h2>
                    <p className="landing-subtext mb-0">
                        Replace disconnected PDFs and guesswork with citation-backed answers and priority practice.
                    </p>
                </div>

                {/* 2-Column Visual Comparison */}
                <div className="row g-4">
                    {/* Left: Before */}
                    <div className="col-12 col-lg-6">
                        <div className="comparison-card">
                            <div className="d-flex align-items-center justify-content-between gap-2">
                                <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-3 py-2 rounded-pill">
                                    <i className="bi bi-x-circle-fill me-1" aria-hidden="true" />
                                    Before: Scattered Study
                                </span>
                                <span className="text-muted small fw-semibold">Unstructured</span>
                            </div>

                            {/* Visual Mini-Diagram: Chaotic Files */}
                            <div className="p-3 rounded-3 bg-light border d-flex flex-column gap-2" style={{ borderColor: '#e8eaf2' }}>
                                <div className="d-flex align-items-center justify-content-between bg-white p-2 px-3 rounded-2 border">
                                    <span className="small text-secondary text-truncate">
                                        <i className="bi bi-file-earmark-pdf text-danger me-2" aria-hidden="true" />
                                        Slides_v2_final_FINAL.pdf
                                    </span>
                                    <span className="badge bg-light text-muted border">No Index</span>
                                </div>
                                <div className="d-flex align-items-center justify-content-between bg-white p-2 px-3 rounded-2 border">
                                    <span className="small text-secondary text-truncate">
                                        <i className="bi bi-file-earmark-text text-muted me-2" aria-hidden="true" />
                                        PastPaper_2023_scan.pdf
                                    </span>
                                    <span className="badge bg-light text-muted border">Unmapped</span>
                                </div>
                                <div className="d-flex align-items-center justify-content-between bg-white p-2 px-3 rounded-2 border">
                                    <span className="small text-secondary text-truncate">
                                        <i className="bi bi-question-circle text-warning me-2" aria-hidden="true" />
                                        Generic AI Answer
                                    </span>
                                    <span className="badge bg-danger-subtle text-danger">No Source Page</span>
                                </div>
                            </div>

                            {/* 3 Scannable Chips */}
                            <div className="d-flex flex-wrap gap-2">
                                <span className="comparison-chip bg-danger-subtle text-danger">
                                    <i className="bi bi-files" aria-hidden="true" />
                                    Unstructured Slides
                                </span>
                                <span className="comparison-chip bg-danger-subtle text-danger">
                                    <i className="bi bi-file-earmark-x" aria-hidden="true" />
                                    Unreviewed Past Papers
                                </span>
                                <span className="comparison-chip bg-danger-subtle text-danger">
                                    <i className="bi bi-compass" aria-hidden="true" />
                                    Blind Revision
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Right: After */}
                    <div className="col-12 col-lg-6">
                        <div className="comparison-card comparison-card--after">
                            <div className="d-flex align-items-center justify-content-between gap-2">
                                <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2 rounded-pill">
                                    <i className="bi bi-check-circle-fill me-1" aria-hidden="true" />
                                    After: CourseMind Workspace
                                </span>
                                <span className="text-primary small fw-semibold">Exam-Ready</span>
                            </div>

                            {/* Visual Mini-Diagram: Grounded Workspace */}
                            <div className="p-3 rounded-3 bg-light border d-flex flex-column gap-2" style={{ borderColor: '#e8eaf2' }}>
                                <div className="d-flex align-items-center justify-content-between bg-white p-2 px-3 rounded-2 border">
                                    <span className="small fw-semibold text-dark text-truncate">
                                        <i className="bi bi-journal-check text-primary me-2" aria-hidden="true" />
                                        Lec04_AlphaBeta.pdf
                                    </span>
                                    <span className="badge bg-success-subtle text-success">Page 4 • 92% Match</span>
                                </div>
                                <div className="d-flex align-items-center justify-content-between bg-white p-2 px-3 rounded-2 border">
                                    <span className="small fw-semibold text-dark text-truncate">
                                        <i className="bi bi-diagram-3 text-secondary me-2" aria-hidden="true" />
                                        Adversarial Search → Pruning
                                    </span>
                                    <span className="badge bg-primary-subtle text-primary">6 Questions</span>
                                </div>
                                <div className="d-flex align-items-center justify-content-between bg-white p-2 px-3 rounded-2 border">
                                    <span className="small fw-semibold text-dark text-truncate">
                                        <i className="bi bi-bar-chart-line text-success me-2" aria-hidden="true" />
                                        Priority Topic Score
                                    </span>
                                    <span className="badge bg-primary text-white">88% Mastery</span>
                                </div>
                            </div>

                            {/* 3 Scannable Chips */}
                            <div className="d-flex flex-wrap gap-2">
                                <span className="comparison-chip bg-primary-subtle text-primary">
                                    <i className="bi bi-shield-check" aria-hidden="true" />
                                    Page-Cited RAG
                                </span>
                                <span className="comparison-chip bg-primary-subtle text-primary">
                                    <i className="bi bi-patch-check" aria-hidden="true" />
                                    Verified Exam Bank
                                </span>
                                <span className="comparison-chip bg-primary-subtle text-primary">
                                    <i className="bi bi-graph-up-arrow" aria-hidden="true" />
                                    Priority-Ranked Topics
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default ProblemSection;
