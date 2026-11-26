import { useState } from 'react';

const FEATURE_TABS = [
    {
        id: 'chat',
        icon: 'bi-chat-dots',
        title: 'Citation AI Chat',
        caption: 'Answers grounded strictly in your uploaded lecture pages.',
    },
    {
        id: 'practice',
        icon: 'bi-check2-square',
        title: 'Practice & Drill',
        caption: 'MCQ, written, past-paper, and DFS branch practice modes.',
    },
    {
        id: 'past-papers',
        icon: 'bi-file-earmark-text',
        title: 'Past-Paper Archive',
        caption: 'Extract, verify, and map official exam questions to topics.',
    },
    {
        id: 'syllabus',
        icon: 'bi-diagram-3',
        title: 'Syllabus Tree',
        caption: 'Structured units, subtopics, and prerequisite dependency chains.',
    },
    {
        id: 'insights',
        icon: 'bi-bar-chart-line',
        title: 'Topic Insights',
        caption: 'Identify weak spots and high-frequency exam topics fast.',
    },
    {
        id: 'planner',
        icon: 'bi-calendar2-week',
        title: 'Smart Study Plan',
        caption: 'Daily task schedules budgeted around your exam date.',
    },
    {
        id: 'duel',
        icon: 'bi-grid-3x3-gap',
        title: 'Quiz Duel',
        caption: '3×3 Tic-Tac-Toe strategy battles powered by course MCQs.',
    },
    {
        id: 'documents',
        icon: 'bi-folder2-open',
        title: 'Document Hub',
        caption: 'Upload syllabi, notes, and past papers for vector indexing.',
    },
];

export function FeaturesSection() {
    const [activeIndex, setActiveIndex] = useState(0);
    const [selectedSource, setSelectedSource] = useState('p12');
    const [selectedOption, setSelectedOption] = useState('b');
    const [duelBoard, setDuelBoard] = useState(['X', '', 'O', '', 'X', '', '', '', 'O']);

    const activeTab = FEATURE_TABS[activeIndex];

    const handlePrev = () => {
        setActiveIndex((prev) => (prev - 1 + FEATURE_TABS.length) % FEATURE_TABS.length);
    };

    const handleNext = () => {
        setActiveIndex((prev) => (prev + 1) % FEATURE_TABS.length);
    };

    const handleDuelCellClick = (cellIdx) => {
        setDuelBoard((prev) => {
            if (prev[cellIdx]) return prev;
            const next = [...prev];
            next[cellIdx] = 'X';
            return next;
        });
    };

    return (
        <section id="features" className="w-100 py-5" style={{ backgroundColor: '#f7f8fc' }}>
            <div className="container py-lg-4">
                {/* Section Header */}
                <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between mb-4 mb-lg-5 gap-3">
                    <div>
                        <span className="landing-eyebrow">8 Integrated Engines</span>
                        <h2 className="h2 landing-heading mb-0">
                            Every Study Tool in One Workspace
                        </h2>
                    </div>
                    <p className="landing-subtext mb-0" style={{ maxWidth: '420px' }}>
                        Explore how CourseMind connects your course materials, AI chat, and exam drills.
                    </p>
                </div>

                {/* 2-Pane Interactive Feature Explorer */}
                <div className="feature-explorer">
                    {/* Left: 8 Clickable Feature Tabs */}
                    <div className="feature-tabs-rail" role="tablist" aria-label="CourseMind AI features">
                        {FEATURE_TABS.map((tab, idx) => {
                            const isActive = idx === activeIndex;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => setActiveIndex(idx)}
                                    className={`feature-tab-btn ${isActive ? 'is-active' : ''}`}
                                >
                                    <span className="feature-tab-icon">
                                        <i className={`bi ${tab.icon}`} aria-hidden="true" />
                                    </span>
                                    <span className="min-w-0">
                                        <span className="d-block fw-bold text-dark small text-truncate">
                                            {tab.title}
                                        </span>
                                        <span className="d-none d-lg-block text-secondary text-truncate" style={{ fontSize: '0.75rem' }}>
                                            {tab.caption}
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Right: Interactive Visual Canvas */}
                    <div className="feature-preview-canvas" role="tabpanel">
                        <div>
                            {/* Canvas Header */}
                            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-3 mb-3 border-bottom">
                                <div className="d-flex align-items-center gap-2 min-w-0">
                                    <span className="feature-tab-icon" style={{ background: '#eff6ff', color: '#0077fe' }}>
                                        <i className={`bi ${activeTab.icon}`} aria-hidden="true" />
                                    </span>
                                    <div className="min-w-0">
                                        <h3 className="h6 fw-bold text-dark mb-0 text-truncate">{activeTab.title}</h3>
                                        <div className="text-secondary small text-truncate">{activeTab.caption}</div>
                                    </div>
                                </div>
                                <span className="badge bg-light text-secondary border">
                                    {activeIndex + 1} / {FEATURE_TABS.length}
                                </span>
                            </div>

                            {/* Dynamic Visual Canvas by Tab */}
                            {activeTab.id === 'chat' && (
                                <div className="d-flex flex-column gap-3">
                                    <div className="p-3 rounded-3 bg-light border d-flex flex-column gap-2">
                                        <div className="d-flex align-items-center justify-content-between gap-2">
                                            <span className="badge bg-success-subtle text-success">Well Supported</span>
                                            <span className="text-muted" style={{ fontSize: '0.75rem' }}>Depth: Detailed</span>
                                        </div>
                                        <p className="small text-dark mb-1 fw-medium">
                                            Optimal move ordering cuts Alpha-Beta complexity from O(b^d) to O(b^(d/2)).
                                        </p>
                                        <div className="d-flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedSource('p12')}
                                                className={`btn btn-sm ${selectedSource === 'p12' ? 'btn-primary' : 'btn-white border text-dark'}`}
                                            >
                                                Lec 04 • p.12
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedSource('p14')}
                                                className={`btn btn-sm ${selectedSource === 'p14' ? 'btn-primary' : 'btn-white border text-dark'}`}
                                            >
                                                Lec 04 • p.14
                                            </button>
                                        </div>
                                    </div>
                                    <div className="p-3 rounded-3 border bg-white small text-secondary">
                                        <span className="fw-bold text-primary me-2">
                                            {selectedSource === 'p12' ? 'Page 12 Excerpt:' : 'Page 14 Excerpt:'}
                                        </span>
                                        {selectedSource === 'p12'
                                            ? '“Examining best moves first triggers α-β cutoffs at depth 2.”'
                                            : '“Killer Move heuristic prioritizes cutoff moves at equal depth.”'}
                                    </div>
                                </div>
                            )}

                            {activeTab.id === 'practice' && (
                                <div className="d-flex flex-column gap-3">
                                    <div className="d-flex flex-wrap gap-2">
                                        <span className="badge bg-primary text-white px-2 py-1">Generated</span>
                                        <span className="badge bg-light text-dark border px-2 py-1">Past-Paper</span>
                                        <span className="badge bg-light text-dark border px-2 py-1">Branch DFS</span>
                                    </div>
                                    <div className="p-3 rounded-3 bg-light border d-flex flex-column gap-2">
                                        <div className="fw-semibold small text-dark">
                                            Which heuristic prioritizes moves causing cutoffs at the same depth?
                                        </div>
                                        {[
                                            { id: 'a', label: 'A) Breadth-First Ordering' },
                                            { id: 'b', label: 'B) Killer Move Heuristic (Correct)' },
                                        ].map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setSelectedOption(opt.id)}
                                                className={`p-2 px-3 rounded-2 border text-start small d-flex align-items-center justify-content-between ${
                                                    selectedOption === opt.id
                                                        ? opt.id === 'b'
                                                            ? 'bg-success-subtle border-success text-success fw-semibold'
                                                            : 'bg-danger-subtle border-danger text-danger fw-semibold'
                                                        : 'bg-white text-dark'
                                                }`}
                                            >
                                                <span>{opt.label}</span>
                                                <i className={`bi ${selectedOption === opt.id ? 'bi-check-circle-fill' : 'bi-circle'}`} aria-hidden="true" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeTab.id === 'past-papers' && (
                                <div className="d-flex flex-column gap-2">
                                    <div className="p-3 rounded-3 bg-light border d-flex flex-column gap-2">
                                        <div className="d-flex align-items-center justify-content-between gap-2">
                                            <span className="badge bg-success-subtle text-success">Reviewed</span>
                                            <span className="badge bg-white text-dark border">5 Marks</span>
                                        </div>
                                        <div className="fw-semibold small text-dark">
                                            Explain why move ordering determines Alpha-Beta pruning efficiency.
                                        </div>
                                        <div className="d-flex flex-wrap gap-2">
                                            <span className="badge bg-primary-subtle text-primary">2024 Final • Q2(b)</span>
                                            <span className="badge bg-white text-secondary border">Topic: Alpha-Beta Pruning</span>
                                        </div>
                                    </div>
                                    <div className="p-3 rounded-3 bg-light border d-flex align-items-center justify-content-between gap-2">
                                        <span className="small fw-semibold text-dark text-truncate">
                                            Prove A* optimality with admissible h(n)
                                        </span>
                                        <span className="badge bg-success-subtle text-success flex-shrink-0">6 Marks</span>
                                    </div>
                                </div>
                            )}

                            {activeTab.id === 'syllabus' && (
                                <div className="p-3 rounded-3 bg-light border d-flex flex-column gap-2">
                                    <div className="p-2 px-3 rounded-2 bg-white border fw-bold small text-dark d-flex justify-content-between">
                                        <span>Unit 2: Adversarial Search</span>
                                        <span className="badge bg-primary-subtle text-primary">Parent Unit</span>
                                    </div>
                                    <div className="ms-3 p-2 px-3 rounded-2 bg-white border small text-dark d-flex justify-content-between">
                                        <span>↳ 2.1 Minimax Algorithm</span>
                                        <span className="text-success fw-semibold">Foundation</span>
                                    </div>
                                    <div className="ms-3 p-2 px-3 rounded-2 bg-white border small text-dark d-flex justify-content-between">
                                        <span>↳ 2.2 Alpha-Beta Pruning</span>
                                        <span className="badge bg-secondary-subtle text-secondary">Requires: 2.1</span>
                                    </div>
                                </div>
                            )}

                            {activeTab.id === 'insights' && (
                                <div className="p-3 rounded-3 bg-light border d-flex flex-column gap-3">
                                    {[
                                        { topic: 'Alpha-Beta Pruning', freq: 86, mastery: '72% • Priority', bar: 'bg-warning' },
                                        { topic: 'A* Heuristic Search', freq: 74, mastery: '91% • Strong', bar: 'bg-success' },
                                        { topic: 'Markov Decision Processes', freq: 64, mastery: '58% • Needs Drill', bar: 'bg-danger' },
                                    ].map((row) => (
                                        <div key={row.topic} className="bg-white p-2 px-3 rounded-2 border">
                                            <div className="d-flex align-items-center justify-content-between small mb-1 gap-2">
                                                <span className="fw-semibold text-dark text-truncate">{row.topic}</span>
                                                <span className="text-secondary flex-shrink-0">{row.mastery}</span>
                                            </div>
                                            <div className="w-100 rounded-pill bg-light" style={{ height: '6px', overflow: 'hidden' }}>
                                                <div className={`h-100 rounded-pill ${row.bar}`} style={{ width: `${row.freq}%` }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab.id === 'planner' && (
                                <div className="d-flex flex-column gap-2">
                                    {[
                                        { day: 'Mon', task: 'Review Lec 04 & Alpha-Beta Notes', mins: '45 min', status: 'Done' },
                                        { day: 'Tue', task: 'Branch DFS Drill: Adversarial Search', mins: '35 min', status: 'Today' },
                                        { day: 'Wed', task: 'Past-Paper Timed Set (2024 Final)', mins: '50 min', status: 'Upcoming' },
                                    ].map((item) => (
                                        <div key={item.day} className="p-2 px-3 rounded-3 bg-light border d-flex align-items-center justify-content-between gap-2">
                                            <div className="d-flex align-items-center gap-2 min-w-0">
                                                <span className="badge bg-primary text-white">{item.day}</span>
                                                <span className="small fw-semibold text-dark text-truncate">{item.task}</span>
                                            </div>
                                            <span className="badge bg-white text-secondary border flex-shrink-0">{item.mins}</span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab.id === 'duel' && (
                                <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-4 p-3 rounded-3 bg-light border">
                                    <div className="quiz-duel-mini-grid" aria-label="Interactive Quiz Duel preview board">
                                        {duelBoard.map((mark, i) => (
                                            <button
                                                key={i}
                                                type="button"
                                                onClick={() => handleDuelCellClick(i)}
                                                className={`quiz-duel-cell ${
                                                    mark === 'X' ? 'text-primary' : mark === 'O' ? 'text-danger' : 'text-muted'
                                                }`}
                                                aria-label={`Duel cell ${i + 1}`}
                                            >
                                                {mark || '+'}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="min-w-0 flex-grow-1">
                                        <span className="badge bg-primary-subtle text-primary mb-2">Interactive 3×3 Board</span>
                                        <div className="fw-bold small text-dark mb-1">
                                            Answer course MCQs to claim squares
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setDuelBoard(['X', '', 'O', '', 'X', '', '', '', 'O'])}
                                            className="btn btn-sm btn-white border mt-1"
                                        >
                                            Reset Board
                                        </button>
                                    </div>
                                </div>
                            )}

                            {activeTab.id === 'documents' && (
                                <div className="d-flex flex-column gap-2">
                                    {[
                                        { name: 'CS301_Syllabus_Fall2025.pdf', chunks: '42 chunks', tag: 'Syllabus' },
                                        { name: 'Lec04_AlphaBeta_Pruning.pdf', chunks: '68 chunks', tag: 'Lecture' },
                                        { name: 'CS301_Final_2024.pdf', chunks: '31 chunks', tag: 'Past Paper' },
                                    ].map((doc) => (
                                        <div key={doc.name} className="p-2 px-3 rounded-3 bg-light border d-flex align-items-center justify-content-between gap-2">
                                            <div className="d-flex align-items-center gap-2 min-w-0">
                                                <i className="bi bi-file-earmark-pdf text-danger flex-shrink-0" aria-hidden="true" />
                                                <span className="small fw-semibold text-dark text-truncate">{doc.name}</span>
                                            </div>
                                            <div className="d-flex align-items-center gap-2 flex-shrink-0">
                                                <span className="text-muted small d-none d-sm-inline">{doc.chunks}</span>
                                                <span className="badge bg-success-subtle text-success">Indexed</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Previous / Next Controls */}
                        <div className="d-flex align-items-center justify-content-between pt-3 border-top">
                            <button
                                type="button"
                                onClick={handlePrev}
                                className="btn btn-sm btn-white border text-dark feature-nav-btn"
                            >
                                <i className="bi bi-arrow-left" aria-hidden="true" />
                                <span>Previous</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleNext}
                                className="btn btn-sm btn-primary feature-nav-btn"
                            >
                                <span>Next</span>
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default FeaturesSection;
