import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { formatPercent } from '@/utils/formatPercent';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { useTopicEvidence } from '../hooks/useTopicEvidence';

/**
 * Right-hand slide-over drawer showing grounded past-paper question evidence
 * for a selected syllabus topic.
 */
export default function TopicEvidenceDrawer({ courseId, topicId, topicTitle, onClose }) {
    const { data, isLoading, isError, error, refetch } = useTopicEvidence(courseId, topicId);

    const resolvedTitle = data?.topic?.title || topicTitle || 'Topic Evidence';
    const frequency = data?.frequency || null;
    const papers = useMemo(
        () => (Array.isArray(data?.papers) ? data.papers : []),
        [data?.papers],
    );
    const questionCount = data?.question_count ?? 0;
    const isSufficient = Boolean(frequency?.data_sufficient);

    const marksSummary = useMemo(() => {
        if (!isSufficient) {
            return { total: null, maxSingle: null };
        }
        let total = 0;
        let maxSingle = 0;
        let hasAny = false;
        for (const paper of papers) {
            const qs = Array.isArray(paper.questions) ? paper.questions : [];
            for (const q of qs) {
                if (q.marks != null && !Number.isNaN(Number(q.marks))) {
                    const val = Number(q.marks);
                    total += val;
                    if (val > maxSingle) maxSingle = val;
                    hasAny = true;
                }
            }
        }
        return hasAny
            ? { total: Number(total.toFixed(2)), maxSingle }
            : { total: null, maxSingle: null };
    }, [papers, isSufficient]);

    const practiceUrl = topicId
        ? `${coursePath(courseId, COURSE_TAB.PRACTICE)}?mode=generated&topic=${encodeURIComponent(topicId)}`
        : coursePath(courseId, COURSE_TAB.PRACTICE);
    const syllabusUrl = topicId
        ? `${coursePath(courseId, COURSE_TAB.SYLLABUS)}?topic=${encodeURIComponent(topicId)}`
        : coursePath(courseId, COURSE_TAB.SYLLABUS);

    return (
        <Offcanvas
            show={Boolean(topicId)}
            onHide={onClose}
            placement="end"
            className="insights-evidence-drawer"
            aria-labelledby="topic-evidence-drawer-title"
        >
            <Offcanvas.Header className="insights-evidence-drawer__header">
                <div className="w-100">
                    <div className="d-flex align-items-center justify-content-between gap-2">
                        <span className="insights-evidence-drawer__eyebrow">
                            <i className="bi bi-journal-bookmark-fill" aria-hidden="true" />
                            <span>EXAM CORPUS EVIDENCE</span>
                        </span>
                        <button
                            type="button"
                            className="insights-evidence-drawer__close"
                            aria-label="Close topic evidence"
                            onClick={onClose}
                        >
                            <i className="bi bi-x-lg" aria-hidden="true" />
                        </button>
                    </div>

                    <h2
                        id="topic-evidence-drawer-title"
                        className="insights-evidence-drawer__title"
                    >
                        {resolvedTitle}
                    </h2>
                    <p className="insights-evidence-drawer__subtitle">
                        Past-paper citations &amp; recurring question breakdown
                    </p>
                </div>
            </Offcanvas.Header>

            <Offcanvas.Body className="insights-evidence-drawer__body">
                {isLoading && (
                    <div className="d-flex flex-column gap-3" aria-busy="true" aria-label="Loading topic evidence">
                        <div className="insights-evidence-summary-strip placeholder-glow">
                            <span className="placeholder col-10 mx-auto rounded" style={{ height: 34 }} />
                            <span className="placeholder col-10 mx-auto rounded" style={{ height: 34 }} />
                            <span className="placeholder col-10 mx-auto rounded" style={{ height: 34 }} />
                        </div>
                        {[1, 2, 3].map((item) => (
                            <div key={item} className="insights-evidence-card">
                                <div className="placeholder-glow">
                                    <span className="placeholder col-6 rounded mb-2" />
                                    <span className="placeholder col-12 rounded" style={{ height: 56 }} />
                                    <span className="placeholder col-5 rounded mt-2" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {!isLoading && isError && (
                    <ErrorState
                        title="Could not load topic evidence"
                        message={getAiErrorMessage(error, 'Failed to fetch past-paper evidence for this topic.')}
                        onRetry={refetch}
                    />
                )}

                {!isLoading && !isError && (papers.length === 0 || questionCount === 0) && (
                    <EmptyState
                        icon="bi-journal-x"
                        title="No reviewed past-paper questions linked to this topic yet"
                        message="Review and map past-paper questions to this syllabus topic to view grounded citations here."
                        action={
                            <Link
                                to={coursePath(courseId, COURSE_TAB.PAST_PAPERS)}
                                onClick={onClose}
                                className="btn btn-sm btn-primary d-inline-flex align-items-center gap-2"
                            >
                                <span>Go to Past Papers</span>
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                            </Link>
                        }
                    />
                )}

                {!isLoading && !isError && papers.length > 0 && questionCount > 0 && (
                    <div>
                        {/* 3-Tile Summary Strip */}
                        <div className="insights-evidence-summary-strip">
                            <div>
                                <div className="insights-evidence-summary-strip__label">Questions</div>
                                <div className="insights-evidence-summary-strip__value">{questionCount}</div>
                            </div>
                            <div>
                                <div className="insights-evidence-summary-strip__label">Total Marks</div>
                                <div className="insights-evidence-summary-strip__value">
                                    {marksSummary.total != null ? marksSummary.total : '—'}
                                </div>
                            </div>
                            <div>
                                <div className="insights-evidence-summary-strip__label">Max Single</div>
                                <div className="insights-evidence-summary-strip__value">
                                    {marksSummary.maxSingle != null ? `${marksSummary.maxSingle}m` : '—'}
                                </div>
                            </div>
                        </div>

                        {/* Reliability Status Pill */}
                        {frequency && (
                            <div className="mb-3">
                                {isSufficient ? (
                                    <div className="insights-evidence-pill is-sufficient">
                                        <i className="bi bi-check-circle-fill flex-shrink-0" aria-hidden="true" />
                                        <span>
                                            Data-Sufficient Sample ({frequency.total_ready_papers} Verified Papers
                                            {frequency.percentage != null ? ` · ${formatPercent(frequency.percentage)}% recurrence` : ''})
                                        </span>
                                    </div>
                                ) : (
                                    <div className="insights-evidence-pill is-insufficient">
                                        <i className="bi bi-exclamation-triangle-fill flex-shrink-0" aria-hidden="true" />
                                        <span>
                                            {frequency.warning || 'Limited past-paper sample — percentages and marks withheld.'}
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Exam Citations List */}
                        <div>
                            {papers.map((paper) => {
                                const questions = Array.isArray(paper.questions) ? paper.questions : [];
                                return questions.map((q) => (
                                    <article
                                        key={q.question_id || `${paper.document_id}-${q.question_number}`}
                                        className="insights-evidence-card"
                                    >
                                        <div className="d-flex align-items-start justify-content-between gap-2">
                                            <div className="fw-semibold text-dark" style={{ fontSize: '0.84rem' }}>
                                                {paper.year ? `${paper.year} Exam` : (paper.document_title || 'Past Paper')}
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

                                        <div className="insights-evidence-quote">
                                            {q.question_text || 'Question text unavailable.'}
                                        </div>

                                        <div className="insights-evidence-meta">
                                            <i className="bi bi-file-earmark-pdf flex-shrink-0" aria-hidden="true" />
                                            <span className="text-truncate">
                                                {paper.document_title || 'Past Paper'}
                                                {q.page_number != null ? ` · Page ${q.page_number}` : ''}
                                            </span>
                                        </div>
                                    </article>
                                ));
                            })}
                        </div>
                    </div>
                )}
            </Offcanvas.Body>

            <div className="insights-evidence-drawer__footer">
                <Link
                    to={practiceUrl}
                    onClick={onClose}
                    className="insights-evidence-cta-primary"
                >
                    <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
                    <span>Practise This Topic</span>
                </Link>
                <div className="insights-evidence-cta-row">
                    <Link
                        to={syllabusUrl}
                        onClick={onClose}
                        className="insights-evidence-cta-secondary"
                    >
                        <span>Open in Syllabus</span>
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                    </Link>
                    <button
                        type="button"
                        onClick={onClose}
                        className="insights-evidence-cta-muted"
                    >
                        Close Evidence
                    </button>
                </div>
            </div>
        </Offcanvas>
    );
}
