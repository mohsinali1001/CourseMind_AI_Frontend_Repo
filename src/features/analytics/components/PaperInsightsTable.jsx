import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { formatPercent } from '@/utils/formatPercent';
import { getAiErrorMessage } from '@/utils/aiErrors';
import TopicFrequencyNotice from './TopicFrequencyNotice';

const FILTER_MODES = {
    ALL: 'all',
    OFTEN: 'often',
    HIGH_MARKS: 'high-marks',
};

function formatQuestionCount(count) {
    const n = Number(count ?? 0);
    return `${n} ${n === 1 ? 'Q' : 'Qs'}`;
}

function renderMarksCell(topic, reliable, minimumPapersRequired) {
    if (!reliable) {
        return (
            <span
                className="paper-insights-withheld-text"
                title={`Withheld until at least ${minimumPapersRequired} ready past papers are processed`}
                aria-label={`Withheld until ${minimumPapersRequired} ready past papers`}
            >
                &mdash;
            </span>
        );
    }

    const marks = topic.marks;
    if (!marks || marks.total == null) {
        return <span className="text-muted" style={{ fontSize: '0.78125rem' }}>No marks</span>;
    }

    return (
        <div className="d-flex flex-column gap-0.5">
            <span className="fw-bold text-dark" style={{ fontSize: '0.8125rem' }}>
                {marks.total} total
            </span>
            <span className="text-muted" style={{ fontSize: '0.71875rem' }}>
                avg {marks.average ?? '—'} &bull; max {marks.highest ?? '—'}m
            </span>
        </div>
    );
}

/**
 * Paper Insights view: per-topic exam frequency, exam years, and marks
 * across reviewed past papers, honoring backend 2-paper reliability gating.
 */
export default function PaperInsightsTable({
    courseId,
    data,
    selectedTopicId,
    onSelectTopic,
    isLoading,
    isError,
    error,
    onRetry,
}) {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterMode, setFilterMode] = useState(FILTER_MODES.ALL);

    const reliable = Boolean(data?.reliable);
    const warning = data?.warning || null;
    const totalReadyPapers = data?.total_ready_papers ?? 0;
    const minimumPapersRequired = data?.minimum_papers_required ?? 2;
    const topics = useMemo(
        () => (Array.isArray(data?.topics) ? data.topics : []),
        [data?.topics],
    );

    const summaryStats = useMemo(() => {
        let totalQuestions = 0;
        let maxFreqTopic = null;
        let maxQuestionMarks = null;
        const yearSet = new Set();

        for (const t of topics) {
            totalQuestions += t.question_count ?? 0;
            if (Array.isArray(t.years)) {
                for (const yr of t.years) yearSet.add(yr);
            }
            if (reliable && t.frequency_percentage != null) {
                if (
                    !maxFreqTopic ||
                    t.frequency_percentage > maxFreqTopic.frequency_percentage
                ) {
                    maxFreqTopic = t;
                }
            }
            if (reliable && t.marks?.highest != null) {
                if (maxQuestionMarks == null || t.marks.highest > maxQuestionMarks) {
                    maxQuestionMarks = t.marks.highest;
                }
            }
        }

        const sortedYears = Array.from(yearSet).sort((a, b) => a - b);
        const yearSpan =
            sortedYears.length >= 2
                ? `${sortedYears[0]}–${sortedYears[sortedYears.length - 1]}`
                : sortedYears.length === 1
                    ? String(sortedYears[0])
                    : null;

        return { totalQuestions, maxFreqTopic, maxQuestionMarks, yearSpan };
    }, [topics, reliable]);

    const highMarksThreshold = useMemo(() => {
        if (!reliable) return 15;
        const totals = topics
            .map((t) => t.marks?.total)
            .filter((v) => v != null)
            .sort((a, b) => a - b);
        if (totals.length === 0) return 15;
        const median = totals[Math.floor(totals.length / 2)];
        return Math.max(1, median);
    }, [topics, reliable]);

    const filteredTopics = useMemo(() => {
        const needle = searchQuery.trim().toLowerCase();
        return topics.filter((topic) => {
            if (reliable && filterMode === FILTER_MODES.OFTEN && !topic.often_examined) {
                return false;
            }
            if (
                reliable &&
                filterMode === FILTER_MODES.HIGH_MARKS &&
                (topic.marks?.total == null || topic.marks.total < highMarksThreshold)
            ) {
                return false;
            }
            if (!needle) return true;
            return (topic.topic_title || '').toLowerCase().includes(needle);
        });
    }, [topics, reliable, filterMode, highMarksThreshold, searchQuery]);

    if (isLoading) {
        return (
            <div className="priority-table-card p-4" aria-busy="true" aria-label="Loading paper insights">
                <div className="placeholder-glow d-flex flex-column gap-3">
                    <span className="placeholder col-4 rounded" style={{ height: 24 }} />
                    <span className="placeholder col-12 rounded" style={{ height: 76 }} />
                    <span className="placeholder col-12 rounded" style={{ height: 48 }} />
                    <span className="placeholder col-12 rounded" style={{ height: 48 }} />
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="priority-table-card p-4">
                <ErrorState
                    title="Could not load paper insights"
                    message={getAiErrorMessage(error, 'Unable to load past-paper topic insights.')}
                    onRetry={onRetry}
                />
            </div>
        );
    }

    return (
        <div className="paper-insights-section">
            {/* A. View Header */}
            <div className="paper-insights-header">
                <div>
                    <div className="paper-insights-header__eyebrow">Examination Telemetry</div>
                    <h2 className="paper-insights-header__title">
                        Past-Paper Examination Trends
                    </h2>
                    <p className="paper-insights-header__subtitle">
                        Historical past-paper analysis &amp; examination consistency across verified exam papers.
                    </p>
                </div>
            </div>

            {/* Prominent Reliability Notice when < 2 ready papers */}
            {!reliable && (
                <div>
                    {totalReadyPapers === 0 ? (
                        <TopicFrequencyNotice courseId={courseId} />
                    ) : (
                        <div className="frequency-notice-panel" role="status">
                            <div className="frequency-notice-panel__content">
                                <i
                                    className="bi bi-exclamation-triangle-fill fs-5 flex-shrink-0"
                                    style={{ color: '#D97706', marginTop: 1 }}
                                    aria-hidden="true"
                                />
                                <div className="min-w-0">
                                    <div className="frequency-notice-panel__title">
                                        Limited Past-Paper Sample (&lt; {minimumPapersRequired} Ready Papers)
                                    </div>
                                    <p className="mb-0" style={{ color: '#92400E', lineHeight: 1.45 }}>
                                        {warning || `At least ${minimumPapersRequired} ready past papers are required before frequency percentages and marks are shown.`}
                                    </p>
                                </div>
                            </div>

                            <Link
                                to={coursePath(courseId, COURSE_TAB.PAST_PAPERS)}
                                className="paper-insights-manage-link"
                            >
                                <span>Manage Past Papers</span>
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                            </Link>
                        </div>
                    )}
                </div>
            )}

            {/* B. Sample Status & Compact Summary Metrics Strip */}
            <div className="paper-insights-summary-card">
                <div className="paper-insights-summary-card__status">
                    <span
                        className={`paper-insights-status-dot ${reliable ? 'is-reliable' : 'is-limited'}`}
                        aria-hidden="true"
                    />
                    <div className="min-w-0">
                        <div className="paper-insights-status-title">
                            {reliable
                                ? 'Data-Sufficient Sample'
                                : `Sample Coverage: ${totalReadyPapers} of ${minimumPapersRequired} Ready Papers`}
                        </div>
                        <div className="paper-insights-status-sub">
                            {reliable
                                ? `${totalReadyPapers} verified past paper${totalReadyPapers === 1 ? '' : 's'} analyzed${summaryStats.yearSpan ? ` (${summaryStats.yearSpan})` : ''}`
                                : `Percentages and marks stay withheld until ${minimumPapersRequired} past papers are ready.`}
                        </div>
                    </div>
                </div>

                <div className="paper-insights-metrics-grid">
                    <div className="paper-insights-metric-tile">
                        <span className="paper-insights-metric-tile__label">Total Questions</span>
                        <span className="paper-insights-metric-tile__value">
                            {formatQuestionCount(summaryStats.totalQuestions)}
                        </span>
                    </div>
                    <div className="paper-insights-metric-tile">
                        <span className="paper-insights-metric-tile__label">Papers Analyzed</span>
                        <span className="paper-insights-metric-tile__value">
                            {totalReadyPapers} Official
                        </span>
                    </div>
                    <div className="paper-insights-metric-tile">
                        <span className="paper-insights-metric-tile__label">Most Recurring</span>
                        {reliable && summaryStats.maxFreqTopic ? (
                            <>
                                <span
                                    className="paper-insights-metric-tile__value text-truncate"
                                    title={summaryStats.maxFreqTopic.topic_title}
                                >
                                    {summaryStats.maxFreqTopic.topic_title}
                                </span>
                                <span className="paper-insights-metric-tile__sub">
                                    {formatPercent(summaryStats.maxFreqTopic.frequency_percentage)} recurrence
                                </span>
                            </>
                        ) : (
                            <span
                                className="paper-insights-metric-tile__value text-muted"
                                title={`Requires at least ${minimumPapersRequired} ready past papers`}
                            >
                                &mdash;
                            </span>
                        )}
                    </div>
                    <div className="paper-insights-metric-tile">
                        <span className="paper-insights-metric-tile__label">Max Question Value</span>
                        {reliable && summaryStats.maxQuestionMarks != null ? (
                            <span className="paper-insights-metric-tile__value">
                                {summaryStats.maxQuestionMarks} Marks
                            </span>
                        ) : (
                            <span
                                className="paper-insights-metric-tile__value text-muted"
                                title={`Requires at least ${minimumPapersRequired} ready past papers`}
                            >
                                &mdash;
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {topics.length === 0 ? (
                <div className="priority-table-card p-5 text-center">
                    <EmptyState
                        icon="bi-journal-check"
                        title="No reviewed past-paper insights yet"
                        message="Add syllabus topics and review past-paper questions to see exam frequency and marks."
                        action={
                            <Link
                                to={coursePath(courseId, COURSE_TAB.PAST_PAPERS)}
                                className="btn btn-sm btn-primary d-inline-flex align-items-center gap-2"
                            >
                                <span>Go to Past Papers</span>
                                <i className="bi bi-arrow-right" aria-hidden="true" />
                            </Link>
                        }
                    />
                </div>
            ) : (
                <>
                    {/* C. Filter Chips & Quick Search Toolbar */}
                    <div className="paper-insights-toolbar-row">
                        <div className="paper-insights-filter-chips" role="group" aria-label="Filter paper insights">
                            <button
                                type="button"
                                className={`paper-insights-filter-btn ${filterMode === FILTER_MODES.ALL ? 'is-active' : ''}`}
                                aria-pressed={filterMode === FILTER_MODES.ALL}
                                onClick={() => setFilterMode(FILTER_MODES.ALL)}
                            >
                                <span>All Topics ({topics.length})</span>
                            </button>
                            <button
                                type="button"
                                className={`paper-insights-filter-btn ${filterMode === FILTER_MODES.OFTEN ? 'is-active' : ''}`}
                                aria-pressed={filterMode === FILTER_MODES.OFTEN}
                                disabled={!reliable}
                                title={!reliable ? `Requires at least ${minimumPapersRequired} ready past papers` : undefined}
                                onClick={() => setFilterMode(FILTER_MODES.OFTEN)}
                            >
                                <i className="bi bi-star-fill" aria-hidden="true" />
                                <span>Often Examined</span>
                            </button>
                            <button
                                type="button"
                                className={`paper-insights-filter-btn ${filterMode === FILTER_MODES.HIGH_MARKS ? 'is-active' : ''}`}
                                aria-pressed={filterMode === FILTER_MODES.HIGH_MARKS}
                                disabled={!reliable}
                                title={!reliable ? `Requires at least ${minimumPapersRequired} ready past papers` : undefined}
                                onClick={() => setFilterMode(FILTER_MODES.HIGH_MARKS)}
                            >
                                <i className="bi bi-award-fill" aria-hidden="true" />
                                <span>High Marks</span>
                            </button>
                        </div>

                        <div className="paper-insights-search">
                            <i className="bi bi-search" aria-hidden="true" />
                            <input
                                type="search"
                                className="form-control"
                                placeholder="Search topics..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                aria-label="Search paper insights topics"
                            />
                        </div>
                    </div>

                    {/* D. Responsive Table (>= 992px) & Mobile Cards (< 992px) */}
                    <div className="priority-table-card">
                        {filteredTopics.length === 0 ? (
                            <div className="p-4 text-center">
                                <EmptyState
                                    icon="bi-funnel"
                                    title="No matching topics"
                                    message="Try clearing your search or switching back to All Topics."
                                />
                            </div>
                        ) : (
                            <>
                                <div className="d-none d-lg-block table-responsive">
                                    <table className="table align-middle mb-0 paper-insights-table">
                                        <thead>
                                            <tr>
                                                <th style={{ width: '27%' }}>TOPIC</th>
                                                <th style={{ width: '10%' }} className="text-center">QUESTIONS</th>
                                                <th style={{ width: '11%' }}>PAPER COUNT</th>
                                                <th style={{ width: '12%' }}>YEARS ACTIVE</th>
                                                <th style={{ width: '13%' }}>RECURRENCE %</th>
                                                <th style={{ width: '17%' }}>MARKS DISTRIBUTION</th>
                                                <th style={{ width: '10%' }} className="text-end">EVIDENCE</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredTopics.map((topic) => {
                                                const isSelected = selectedTopicId === topic.topic_id;
                                                const years = Array.isArray(topic.years) ? topic.years : [];
                                                const pct = topic.frequency_percentage;

                                                return (
                                                    <tr
                                                        key={topic.topic_id}
                                                        className={isSelected ? 'is-selected' : ''}
                                                    >
                                                        <td>
                                                            <div className="d-flex flex-column align-items-start gap-1">
                                                                <span className="paper-insights-topic-title">
                                                                    {topic.topic_title}
                                                                </span>
                                                                {reliable && topic.often_examined === true && (
                                                                    <span className="paper-insights-often-badge">
                                                                        <span>Often Examined</span>
                                                                        <i className="bi bi-star-fill" aria-hidden="true" />
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="text-center">
                                                            <span className="fw-bold text-dark" style={{ fontSize: '0.8125rem' }}>
                                                                {formatQuestionCount(topic.question_count)}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className="text-dark fw-medium" style={{ fontSize: '0.8125rem' }}>
                                                                {topic.papers_with_topic ?? 0}
                                                                {totalReadyPapers > 0 ? ` of ${totalReadyPapers}` : ''}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            {years.length > 0 ? (
                                                                <div className="d-flex flex-wrap gap-1">
                                                                    {years.map((yr) => (
                                                                        <span key={yr} className="paper-insights-year-chip">
                                                                            {yr}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            ) : (
                                                                <span className="text-muted" style={{ fontSize: '0.78125rem' }}>—</span>
                                                            )}
                                                        </td>
                                                        <td>
                                                            {reliable && pct != null ? (
                                                                <div className="paper-insights-freq-row">
                                                                    <div className="paper-insights-freq-track" aria-hidden="true">
                                                                        <div
                                                                            className="paper-insights-freq-fill"
                                                                            style={{ width: `${Math.min(100, Math.max(0, Number(pct)))}%` }}
                                                                        />
                                                                    </div>
                                                                    <span className="paper-insights-freq-pct">
                                                                        {formatPercent(pct)}
                                                                    </span>
                                                                </div>
                                                            ) : (
                                                                <span
                                                                    className="paper-insights-withheld-text"
                                                                    title={`Withheld until at least ${minimumPapersRequired} ready past papers are processed`}
                                                                    aria-label={`Withheld until ${minimumPapersRequired} ready past papers`}
                                                                >
                                                                    &mdash;
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td>{renderMarksCell(topic, reliable, minimumPapersRequired)}</td>
                                                        <td className="text-end">
                                                            <button
                                                                type="button"
                                                                className={`paper-insights-evidence-btn ${isSelected ? 'is-active' : ''}`}
                                                                onClick={() => onSelectTopic(topic.topic_id, topic.topic_title)}
                                                            >
                                                                <span>Evidence</span>
                                                                <i className="bi bi-arrow-right" aria-hidden="true" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Mobile & Tablet Cards (< 992px) */}
                                <div className="d-lg-none priority-mobile-list">
                                    {filteredTopics.map((topic) => {
                                        const isSelected = selectedTopicId === topic.topic_id;
                                        const years = Array.isArray(topic.years) ? topic.years : [];
                                        const pct = topic.frequency_percentage;

                                        return (
                                            <div key={topic.topic_id} className="priority-mobile-card">
                                                <div className="d-flex flex-column align-items-start gap-1">
                                                    <span className="paper-insights-topic-title">
                                                        {topic.topic_title}
                                                    </span>
                                                    {reliable && topic.often_examined === true && (
                                                        <span className="paper-insights-often-badge">
                                                            <span>Often Examined</span>
                                                            <i className="bi bi-star-fill" aria-hidden="true" />
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="insights-mobile-metrics">
                                                    <div>
                                                        <div className="text-muted text-xs mb-1">Questions &amp; Papers</div>
                                                        <div className="fw-semibold text-dark text-sm">
                                                            {formatQuestionCount(topic.question_count)} &bull; {topic.papers_with_topic ?? 0}
                                                            {totalReadyPapers > 0 ? ` of ${totalReadyPapers}` : ''} {(topic.papers_with_topic ?? 0) === 1 && totalReadyPapers === 0 ? 'paper' : 'papers'}
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="text-muted text-xs mb-1">Recurrence %</div>
                                                        {reliable && pct != null ? (
                                                            <div className="fw-bold text-dark text-sm">
                                                                {formatPercent(pct)}
                                                            </div>
                                                        ) : (
                                                            <span
                                                                className="paper-insights-withheld-text"
                                                                title={`Withheld until at least ${minimumPapersRequired} ready past papers are processed`}
                                                                aria-label={`Withheld until ${minimumPapersRequired} ready past papers`}
                                                            >
                                                                &mdash;
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="text-muted text-xs mb-1">Marks Distribution</div>
                                                        {renderMarksCell(topic, reliable, minimumPapersRequired)}
                                                    </div>
                                                    <div>
                                                        <div className="text-muted text-xs mb-1">Years Active</div>
                                                        {years.length > 0 ? (
                                                            <div className="d-flex flex-wrap gap-1">
                                                                {years.map((yr) => (
                                                                    <span key={yr} className="paper-insights-year-chip">
                                                                        {yr}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <span className="text-muted text-xs">—</span>
                                                        )}
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    className={`paper-insights-evidence-btn w-100 justify-content-center mt-3 ${isSelected ? 'is-active' : ''}`}
                                                    style={{ minHeight: 38 }}
                                                    onClick={() => onSelectTopic(topic.topic_id, topic.topic_title)}
                                                >
                                                    <span>Evidence</span>
                                                    <i className="bi bi-arrow-right" aria-hidden="true" />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </div>
                </>
            )}

            {/* E. Statistical Reliability Callout */}
            {reliable && (
                <div className="paper-insights-reliability-footer">
                    <div className="d-flex align-items-start gap-2.5 min-w-0">
                        <i
                            className="bi bi-shield-check fs-5 text-primary flex-shrink-0"
                            style={{ marginTop: 1 }}
                            aria-hidden="true"
                        />
                        <div>
                            <div className="fw-bold text-dark" style={{ fontSize: '0.84rem' }}>
                                Statistical Reliability Standard (&ge; {minimumPapersRequired} Ready Past Papers Rule)
                            </div>
                            <p className="text-muted mb-0" style={{ fontSize: '0.78rem', lineHeight: 1.45 }}>
                                Frequency percentages, often-examined flags, and mark distributions are computed strictly from reviewed questions mapped to syllabus topics across {totalReadyPapers} verified past papers.
                            </p>
                        </div>
                    </div>

                    <Link
                        to={coursePath(courseId, COURSE_TAB.PAST_PAPERS)}
                        className="paper-insights-manage-link"
                    >
                        <span>Manage Past Papers</span>
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                    </Link>
                </div>
            )}
        </div>
    );
}
