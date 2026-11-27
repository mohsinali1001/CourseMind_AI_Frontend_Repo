import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { formatPercent } from '@/utils/formatPercent';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { useTopicKnowledge } from '../hooks/useTopicKnowledge';

const DRAWER_SECTIONS = {
    ALL: 'all',
    PASSAGES: 'passages',
    PAST_PAPERS: 'past-papers',
    PRACTICE: 'practice',
};

function formatPageRange(item) {
    const start = item.page_start ?? item.page_number ?? null;
    const end = item.page_end ?? null;
    if (start == null) return null;
    if (end != null && end !== start) return `Pages ${start}–${end}`;
    return `Page ${start}`;
}

/**
 * Right-hand slide-over drawer displaying a single topic's complete knowledge
 * breakdown: linked lecture passages, mapped past-paper questions, and practice items.
 */
export default function TopicKnowledgeDrawer({ courseId, topicId, onClose }) {
    const [activeSection, setActiveSection] = useState(DRAWER_SECTIONS.ALL);

    const { data, isLoading, isError, error, refetch } = useTopicKnowledge(courseId, topicId, {
        limit: 20,
    });

    const topicTitle = data?.topic?.title || 'Topic Knowledge';
    const passages = Array.isArray(data?.passages?.items) ? data.passages.items : [];
    const passagesTotal = data?.passages?.total ?? passages.length;
    const pastQuestions = Array.isArray(data?.past_paper_questions?.items)
        ? data.past_paper_questions.items
        : [];
    const pastTotal = data?.past_paper_questions?.total ?? pastQuestions.length;
    const practiceQuestions = Array.isArray(data?.practice_questions?.items)
        ? data.practice_questions.items
        : [];
    const practiceTotal = data?.practice_questions?.total ?? practiceQuestions.length;
    const totalAll = passagesTotal + pastTotal + practiceTotal;

    const isAllEmpty =
        passages.length === 0 && pastQuestions.length === 0 && practiceQuestions.length === 0;

    const practiceUrl = topicId
        ? `${coursePath(courseId, COURSE_TAB.PRACTICE)}?mode=generated&topic=${encodeURIComponent(topicId)}`
        : coursePath(courseId, COURSE_TAB.PRACTICE);
    const syllabusUrl = topicId
        ? `${coursePath(courseId, COURSE_TAB.SYLLABUS)}?topic=${encodeURIComponent(topicId)}`
        : coursePath(courseId, COURSE_TAB.SYLLABUS);

    const showPassages =
        activeSection === DRAWER_SECTIONS.ALL || activeSection === DRAWER_SECTIONS.PASSAGES;
    const showPastPapers =
        activeSection === DRAWER_SECTIONS.ALL || activeSection === DRAWER_SECTIONS.PAST_PAPERS;
    const showPractice =
        activeSection === DRAWER_SECTIONS.ALL || activeSection === DRAWER_SECTIONS.PRACTICE;

    return (
        <Offcanvas
            show={Boolean(topicId)}
            onHide={onClose}
            placement="end"
            className="insights-knowledge-drawer"
            aria-labelledby="topic-knowledge-drawer-title"
        >
            <div className="insights-knowledge-drawer__accent" aria-hidden="true" />

            <Offcanvas.Header className="insights-knowledge-drawer__header">
                <div className="w-100">
                    <div className="d-flex align-items-center justify-content-between gap-2">
                        <span className="insights-knowledge-drawer__eyebrow">
                            <i className="bi bi-diagram-3-fill" aria-hidden="true" />
                            <span>TOPIC KNOWLEDGE GRAPH</span>
                        </span>
                        <button
                            type="button"
                            className="insights-evidence-drawer__close"
                            aria-label="Close topic knowledge drawer"
                            onClick={onClose}
                        >
                            <i className="bi bi-x-lg" aria-hidden="true" />
                        </button>
                    </div>

                    <h2
                        id="topic-knowledge-drawer-title"
                        className="insights-evidence-drawer__title"
                    >
                        {topicTitle}
                    </h2>
                    <p className="insights-evidence-drawer__subtitle">
                        All linked lecture passages, past-paper questions, and practice items.
                    </p>

                    {!isLoading && !isError && (
                        <div className="kmap-drawer-tabs" role="tablist" aria-label="Knowledge resource filter">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeSection === DRAWER_SECTIONS.ALL}
                                className={`kmap-drawer-tab ${activeSection === DRAWER_SECTIONS.ALL ? 'is-active' : ''}`}
                                onClick={() => setActiveSection(DRAWER_SECTIONS.ALL)}
                            >
                                All ({totalAll})
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeSection === DRAWER_SECTIONS.PASSAGES}
                                className={`kmap-drawer-tab ${activeSection === DRAWER_SECTIONS.PASSAGES ? 'is-active' : ''}`}
                                onClick={() => setActiveSection(DRAWER_SECTIONS.PASSAGES)}
                            >
                                Lecture ({passagesTotal})
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeSection === DRAWER_SECTIONS.PAST_PAPERS}
                                className={`kmap-drawer-tab ${activeSection === DRAWER_SECTIONS.PAST_PAPERS ? 'is-active' : ''}`}
                                onClick={() => setActiveSection(DRAWER_SECTIONS.PAST_PAPERS)}
                            >
                                Past Papers ({pastTotal})
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeSection === DRAWER_SECTIONS.PRACTICE}
                                className={`kmap-drawer-tab ${activeSection === DRAWER_SECTIONS.PRACTICE ? 'is-active' : ''}`}
                                onClick={() => setActiveSection(DRAWER_SECTIONS.PRACTICE)}
                            >
                                Drills ({practiceTotal})
                            </button>
                        </div>
                    )}
                </div>
            </Offcanvas.Header>

            <Offcanvas.Body className="insights-knowledge-drawer__body">
                {isLoading && (
                    <div className="d-flex flex-column gap-3" aria-busy="true" aria-label="Loading topic knowledge">
                        <div className="insights-evidence-summary-strip placeholder-glow">
                            <span className="placeholder col-10 mx-auto rounded" style={{ height: 34 }} />
                            <span className="placeholder col-10 mx-auto rounded" style={{ height: 34 }} />
                            <span className="placeholder col-10 mx-auto rounded" style={{ height: 34 }} />
                        </div>
                        {[1, 2, 3].map((item) => (
                            <div key={item} className="insights-evidence-card">
                                <div className="placeholder-glow">
                                    <span className="placeholder col-6 rounded mb-2" />
                                    <span className="placeholder col-12 rounded" style={{ height: 52 }} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {!isLoading && isError && (
                    <ErrorState
                        title="Could not load topic knowledge"
                        message={getAiErrorMessage(error, 'Failed to fetch detailed knowledge items for this topic.')}
                        onRetry={refetch}
                    />
                )}

                {!isLoading && !isError && isAllEmpty && (
                    <EmptyState
                        icon="bi-diagram-3"
                        title="No linked items found for this topic yet"
                        message="Link lecture passages, map past-paper questions, or generate practice questions to populate this topic."
                    />
                )}

                {!isLoading && !isError && !isAllEmpty && (
                    <div>
                        {/* 3-Tile Summary Strip */}
                        <div className="insights-evidence-summary-strip">
                            <div>
                                <div className="insights-evidence-summary-strip__label">Passages</div>
                                <div className="insights-evidence-summary-strip__value">{passagesTotal}</div>
                            </div>
                            <div>
                                <div className="insights-evidence-summary-strip__label">Past-Paper Qs</div>
                                <div className="insights-evidence-summary-strip__value">{pastTotal}</div>
                            </div>
                            <div>
                                <div className="insights-evidence-summary-strip__label">Practice Qs</div>
                                <div className="insights-evidence-summary-strip__value">{practiceTotal}</div>
                            </div>
                        </div>

                        <div className="d-flex flex-column gap-4">
                            {/* Section 1: Linked Lecture Passages & Sources */}
                            {showPassages && (
                                <section aria-label="Linked Lecture Passages">
                                    <div className="kmap-drawer-section-header">
                                        <span>LINKED LECTURE PASSAGES &amp; SOURCES</span>
                                        <span className="text-primary">{passagesTotal}</span>
                                    </div>

                                    {passages.length === 0 ? (
                                        <div className="kmap-drawer-empty-note">
                                            No lecture passages linked to this topic yet.
                                        </div>
                                    ) : (
                                        <div className="d-flex flex-column gap-2.5">
                                            {passages.map((p, idx) => {
                                                const pageLabel = formatPageRange(p);
                                                return (
                                                    <article key={p.chunk_id || idx} className="kmap-drawer-card">
                                                        <div className="d-flex align-items-start justify-content-between gap-2 mb-1.5">
                                                            <div className="fw-bold text-dark text-sm min-w-0 text-truncate">
                                                                {p.document_title || 'Lecture Document'}
                                                            </div>
                                                            {p.similarity != null && (
                                                                <span className="insights-material-match-pill flex-shrink-0">
                                                                    {formatPercent(Number(p.similarity) * 100)}%
                                                                </span>
                                                            )}
                                                        </div>
                                                        {pageLabel && (
                                                            <div className="text-muted mb-2" style={{ fontSize: '0.72rem' }}>
                                                                {pageLabel}
                                                            </div>
                                                        )}
                                                        {p.excerpt && (
                                                            <div className="kmap-drawer-excerpt">
                                                                {p.excerpt}
                                                            </div>
                                                        )}
                                                    </article>
                                                );
                                            })}
                                        </div>
                                    )}
                                </section>
                            )}

                            {/* Section 2: Mapped Past-Paper Questions */}
                            {showPastPapers && (
                                <section aria-label="Mapped Past-Paper Questions">
                                    <div className="kmap-drawer-section-header">
                                        <span>MAPPED PAST-PAPER QUESTIONS</span>
                                        <span className="text-primary">{pastTotal}</span>
                                    </div>

                                    {pastQuestions.length === 0 ? (
                                        <div className="kmap-drawer-empty-note">
                                            No past-paper questions mapped to this topic yet.
                                        </div>
                                    ) : (
                                        <div className="d-flex flex-column gap-2.5">
                                            {pastQuestions.map((q, idx) => (
                                                <article key={q.question_id || idx} className="kmap-drawer-card">
                                                    <div className="d-flex align-items-start justify-content-between gap-2 mb-1.5">
                                                        <div className="fw-bold text-dark text-sm">
                                                            {q.paper_year ? `${q.paper_year} Exam` : (q.document_title || 'Past Paper')}
                                                        </div>
                                                        <div className="d-flex align-items-center gap-1.5 flex-shrink-0">
                                                            {q.question_number && (
                                                                <span className="insights-evidence-chip is-qnum">
                                                                    Q{String(q.question_number).replace(/^Q/i, '')}
                                                                </span>
                                                            )}
                                                            {q.marks != null && (
                                                                <span className="insights-evidence-chip is-marks">
                                                                    {q.marks} {Number(q.marks) === 1 ? 'Mark' : 'Marks'}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="text-muted mb-2" style={{ fontSize: '0.72rem' }}>
                                                        {q.document_title || 'Past Paper'}
                                                        {q.page_number != null ? ` · Page ${q.page_number}` : ''}
                                                    </div>
                                                    <div className="kmap-drawer-excerpt">
                                                        {q.question_text || 'Question text unavailable.'}
                                                    </div>
                                                </article>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            )}

                            {/* Section 3: Generated Practice Questions */}
                            {showPractice && (
                                <section aria-label="Generated Practice Questions">
                                    <div className="kmap-drawer-section-header">
                                        <span>GENERATED PRACTICE QUESTIONS</span>
                                        <span className="text-primary">{practiceTotal}</span>
                                    </div>

                                    {practiceQuestions.length === 0 ? (
                                        <div className="kmap-drawer-empty-note">
                                            No practice questions generated for this topic yet.
                                        </div>
                                    ) : (
                                        <div className="d-flex flex-column gap-2.5">
                                            {practiceQuestions.map((q, idx) => (
                                                <article key={q.question_id || idx} className="kmap-drawer-card">
                                                    <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                                                        <div className="d-flex align-items-center gap-1.5">
                                                            {q.question_type && (
                                                                <span className="insights-evidence-chip is-qnum text-uppercase">
                                                                    {String(q.question_type).replace(/_/g, ' ')}
                                                                </span>
                                                            )}
                                                            {q.difficulty && (
                                                                <span className="insights-evidence-chip is-marks text-capitalize">
                                                                    {q.difficulty}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                                                            {q.times_answered > 0
                                                                ? `${q.times_correct ?? 0}/${q.times_answered} correct`
                                                                : 'Unattempted'}
                                                        </span>
                                                    </div>
                                                    <div className="kmap-drawer-excerpt">
                                                        {q.question_text || 'Question prompt unavailable.'}
                                                    </div>
                                                </article>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            )}
                        </div>
                    </div>
                )}
            </Offcanvas.Body>

            <div className="insights-knowledge-drawer__footer">
                <Link
                    to={practiceUrl}
                    onClick={onClose}
                    className="insights-evidence-cta-primary"
                >
                    <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
                    <span>Practise Topic</span>
                </Link>
                <Link
                    to={syllabusUrl}
                    onClick={onClose}
                    className="insights-evidence-cta-secondary"
                    style={{ height: 38 }}
                >
                    <span>Open in Syllabus</span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
            </div>
        </Offcanvas>
    );
}
