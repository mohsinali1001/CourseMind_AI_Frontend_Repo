const PROBLEM_SOLUTIONS = [
    {
        id: 'scattered',
        problemIcon: 'bi-exclamation-triangle-fill',
        problemTitle: 'Scattered Materials',
        problemDesc: 'PDFs on desktop, lecture audios in drive, syllabus in email. Disconnected tabs cause cognitive overload.',
        solutionColor: '#0058be',
        solutionBg: 'rgba(0, 88, 190, 0.08)',
        solutionBorder: 'rgba(0, 88, 190, 0.2)',
        solutionTitle: 'Organized Course Workspace',
        solutionDesc: 'Centralized syllabus, auto-indexed lecture notes, and textbook drive.',
    },
    {
        id: 'unstructured',
        problemIcon: 'bi-calendar-x-fill',
        problemTitle: 'Unstructured Prep',
        problemDesc: 'Passive re-reading with zero revision cadence. Cramming all night before exams without retention.',
        solutionColor: '#712ae2',
        solutionBg: 'rgba(113, 42, 226, 0.08)',
        solutionBorder: 'rgba(113, 42, 226, 0.2)',
        solutionTitle: 'Guided Study Workflow',
        solutionDesc: 'Spaced repetition schedules and automated sequential revision plans.',
    },
    {
        id: 'practice',
        problemIcon: 'bi-question-circle-fill',
        problemTitle: 'Limited Practice',
        problemDesc: 'Professor gave only 1 practice exam. No way to test deep edge-case comprehension before test day.',
        solutionColor: '#b10077',
        solutionBg: 'rgba(177, 0, 119, 0.08)',
        solutionBorder: 'rgba(177, 0, 119, 0.2)',
        solutionTitle: 'AI Question Generation',
        solutionDesc: 'Syllabus-calibrated multiple choice and open-ended active recall sets.',
    },
    {
        id: 'progress',
        problemIcon: 'bi-graph-down-arrow',
        problemTitle: 'Unclear Progress',
        problemDesc: 'False sense of mastery until exam scores arrive. Blind spots in dense quantitative topics.',
        solutionColor: '#004395',
        solutionBg: 'rgba(0, 67, 149, 0.08)',
        solutionBorder: 'rgba(0, 67, 149, 0.2)',
        solutionTitle: 'Granular Topic Heatmaps',
        solutionDesc: 'Objective retention scoring pinpointing precisely what to review next.',
    },
];

export function ProblemSection() {
    return (
        <section className="w-100 py-5 bg-light border-top border-bottom" style={{ borderColor: 'rgba(193, 198, 215, 0.4)' }}>
            <div className="container py-lg-4">
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto mb-5" style={{ maxWidth: '640px' }}>
                    <span
                        className="small fw-bold text-uppercase tracking-wider text-primary d-inline-block mb-2"
                        style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}
                    >
                        Academic Friction vs Clarity
                    </span>
                    <h2 className="h2 fw-bold text-dark tracking-tight mb-3">
                        Engineered for the Real Academic Struggle
                    </h2>
                    <p className="text-secondary leading-relaxed mb-0">
                        Eliminate study friction with structured AI workflows that replace chaotic folders with guaranteed mastery.
                    </p>
                </div>

                {/* 4 Cards Grid */}
                <div className="row g-4 row-cols-1 row-cols-md-2 row-cols-lg-4">
                    {PROBLEM_SOLUTIONS.map((item) => (
                        <div key={item.id} className="col d-flex">
                            <div className="problem-solution-card w-100 d-flex flex-column justify-content-between">
                                {/* Problem Part */}
                                <div>
                                    <div
                                        className="d-inline-flex align-items-center gap-1 px-3 py-1 rounded-pill small fw-semibold mb-3 text-danger"
                                        style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', fontSize: '0.75rem' }}
                                    >
                                        <i className={`bi ${item.problemIcon}`} />
                                        <span>{item.problemTitle}</span>
                                    </div>
                                    <p className="small text-secondary mb-4 leading-normal" style={{ minHeight: '60px' }}>
                                        {item.problemDesc}
                                    </p>
                                </div>

                                {/* Transition Arrow & Solution Box */}
                                <div>
                                    <div className="text-center my-2" style={{ color: item.solutionColor }}>
                                        <i className="bi bi-arrow-down fs-5" />
                                    </div>

                                    <div
                                        className="p-3 rounded-3"
                                        style={{
                                            backgroundColor: item.solutionBg,
                                            border: `1px solid ${item.solutionBorder}`,
                                        }}
                                    >
                                        <div
                                            className="fw-bold small mb-1"
                                            style={{ color: item.solutionColor, fontSize: '0.8125rem' }}
                                        >
                                            {item.solutionTitle}
                                        </div>
                                        <p className="text-secondary mb-0" style={{ fontSize: '0.6875rem', lineHeight: 1.45 }}>
                                            {item.solutionDesc}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default ProblemSection;
