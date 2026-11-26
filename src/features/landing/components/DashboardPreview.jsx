import { useState } from 'react';

const WORKSPACE_TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'chat', label: 'AI Chat' },
    { id: 'practice', label: 'Practice' },
    { id: 'insights', label: 'Insights' },
];

export function DashboardPreview() {
    const [activeTab, setActiveTab] = useState('overview');

    return (
        <section id="preview" className="w-100 py-5" style={{ backgroundColor: '#f7f8fc' }}>
            <div className="container py-lg-4">
                {/* Header */}
                <div className="text-center mx-auto mb-5" style={{ maxWidth: '660px' }}>
                    <span className="landing-eyebrow">Live Workspace Preview</span>
                    <h2 className="h2 landing-heading mb-2">
                        Inside the CourseMind AI Workspace
                    </h2>
                    <p className="landing-subtext mb-0">
                        Switch tabs to inspect the dashboard, citation chat, practice drill, and insights.
                    </p>
                </div>

                {/* Interactive Browser Window Frame */}
                <div className="app-window-frame mx-auto" style={{ maxWidth: '1040px' }}>
                    {/* Topbar with Traffic Lights & Clickable Tabs */}
                    <div className="app-window-topbar">
                        <div className="window-traffic-lights" aria-hidden="true">
                            <span className="dot red" />
                            <span className="dot yellow" />
                            <span className="dot green" />
                        </div>

                        <div className="workspace-tab-strip" role="tablist" aria-label="Workspace preview tabs">
                            {WORKSPACE_TABS.map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`workspace-tab-btn ${activeTab === tab.id ? 'is-active' : ''}`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="d-none d-md-flex align-items-center gap-1 text-muted small" style={{ fontSize: '0.6875rem' }}>
                            <i className="bi bi-shield-lock-fill text-success" aria-hidden="true" />
                            <span>coursemind.ai</span>
                        </div>
                    </div>

                    {/* Window Interior */}
                    <div className="row g-0">
                        {/* Sidebar Rail on >= 768px */}
                        <div
                            className="col-md-3 d-none d-md-flex flex-column justify-content-between p-3 border-end"
                            style={{ backgroundColor: '#F7F8FC', borderColor: '#E8EAF2' }}
                        >
                            <div className="d-flex flex-column gap-1">
                                <div className="fw-bold text-dark small px-2 mb-2">CS 301 • AI</div>
                                {WORKSPACE_TABS.map((tab) => (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`btn btn-sm text-start fw-semibold rounded-2 ${
                                            activeTab === tab.id ? 'bg-primary-subtle text-primary' : 'text-secondary'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                            <div className="p-2 rounded-3 bg-white border small text-secondary">
                                Exam in 6 days
                            </div>
                        </div>

                        {/* Active Tab Content */}
                        <div className="col-md-9 col-12 p-3 p-sm-4 bg-white" role="tabpanel">
                            {activeTab === 'overview' && (
                                <div className="d-flex flex-column gap-3">
                                    <div className="row g-3">
                                        {[
                                            { code: 'CS 301', title: 'Artificial Intelligence', pct: 84, color: 'bg-primary' },
                                            { code: 'CS 201', title: 'Data Structures', pct: 92, color: 'bg-secondary' },
                                            { code: 'BIO 304', title: 'Molecular Biology', pct: 76, color: 'bg-success' },
                                        ].map((c) => (
                                            <div key={c.code} className="col-12 col-sm-4">
                                                <div className="p-3 rounded-3 border bg-light h-100">
                                                    <div className="d-flex justify-content-between small mb-1">
                                                        <span className="fw-bold text-primary">{c.code}</span>
                                                        <span className="fw-bold text-dark">{c.pct}%</span>
                                                    </div>
                                                    <div className="small fw-semibold text-dark text-truncate mb-2">{c.title}</div>
                                                    <div className="w-100 rounded-pill bg-white" style={{ height: '5px', overflow: 'hidden' }}>
                                                        <div className={`h-100 rounded-pill ${c.color}`} style={{ width: `${c.pct}%` }} />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="p-3 rounded-3 border bg-light d-flex flex-column flex-sm-row align-items-start align-items-sm-center justify-content-between gap-2">
                                        <div className="small fw-semibold text-dark">
                                            Recommended: Alpha-Beta Branch Practice (15 min)
                                        </div>
                                        <span className="badge bg-primary text-white px-3 py-2">Start Drill</span>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'chat' && (
                                <div className="d-flex flex-column gap-3">
                                    <div className="p-3 rounded-3 bg-light border small">
                                        <div className="d-flex justify-content-between mb-1">
                                            <span className="badge bg-success-subtle text-success">Well Supported</span>
                                            <span className="text-muted">Lec 04 • p.12</span>
                                        </div>
                                        <div className="fw-semibold text-dark">
                                            Optimal move ordering halves the effective branching factor to √b.
                                        </div>
                                    </div>
                                    <div className="p-2 px-3 rounded-3 border bg-white small text-secondary">
                                        Source: Lecture_04_AlphaBeta.pdf (Similarity: 92%)
                                    </div>
                                </div>
                            )}

                            {activeTab === 'practice' && (
                                <div className="d-flex flex-column gap-3">
                                    <div className="d-flex flex-wrap gap-2">
                                        <span className="badge bg-primary text-white">MCQ</span>
                                        <span className="badge bg-light text-dark border">True / False</span>
                                        <span className="badge bg-light text-dark border">Short / Long Answer</span>
                                        <span className="badge bg-light text-dark border">Past-Paper</span>
                                    </div>
                                    <div className="p-3 rounded-3 bg-light border small">
                                        <div className="fw-bold text-dark mb-2">
                                            Q2 • Long Answer: Explain why move ordering is critical in Alpha-Beta pruning.
                                        </div>
                                        <span className="badge bg-success-subtle text-success">Rubric Ready • 5 Marks</span>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'insights' && (
                                <div className="d-flex flex-column gap-2">
                                    <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center small">
                                        <span className="fw-semibold text-dark">Alpha-Beta Pruning</span>
                                        <span className="badge bg-warning-subtle text-warning">High Exam Frequency</span>
                                    </div>
                                    <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center small">
                                        <span className="fw-semibold text-dark">Markov Decision Processes</span>
                                        <span className="badge bg-danger-subtle text-danger">Needs Review • 58%</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default DashboardPreview;
