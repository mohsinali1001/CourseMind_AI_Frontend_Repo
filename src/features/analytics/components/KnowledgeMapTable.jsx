import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { formatPercent } from '@/utils/formatPercent';
import { getAiErrorMessage } from '@/utils/aiErrors';

const FILTER_MODES = {
    ALL: 'all',
    NEEDS_MATERIAL: 'needs-material',
    WEAK_UNASSESSED: 'weak-unassessed',
};

const SORT_MODES = {
    DEFAULT: 'default',
    MASTERY_ASC: 'mastery-asc',
    MASTERY_DESC: 'mastery-desc',
    PAST_DESC: 'past-desc',
    PASSAGES_DESC: 'passages-desc',
};

function getMasteryMeta(mastery) {
    const acc = mastery?.accuracy_percentage;
    const attempts = mastery?.attempts ?? 0;
    const status = mastery?.status;

    if (acc == null || attempts === 0 || status === 'Not Yet Assessed') {
        return {
            label: 'Not Yet Assessed',
            tone: 'unassessed',
            pctText: '—',
            barWidth: 0,
        };
    }

    const num = Number(acc);
    if (num >= 80 || status === 'Strong') {
        return {
            label: 'Strong',
            tone: 'strong',
            pctText: formatPercent(num),
            barWidth: Math.min(100, Math.max(0, num)),
        };
    }
    if (num >= 50 || status === 'Developing') {
        return {
            label: 'Developing',
            tone: 'developing',
            pctText: formatPercent(num),
            barWidth: Math.min(100, Math.max(0, num)),
        };
    }
    return {
        label: 'Weak',
        tone: 'weak',
        pctText: formatPercent(num),
        barWidth: Math.min(100, Math.max(0, num)),
    };
}

/**
 * Consolidated Knowledge Map table joining linked lecture passages,
 * past-paper questions, practice drills, and mastery per syllabus topic.
 */
export default function KnowledgeMapTable({
    courseId,
    data,
    selectedTopicId,
    onInspectTopic,
    isLoading,
    isError,
    error,
    onRetry,
}) {
    const [filterMode, setFilterMode] = useState(FILTER_MODES.ALL);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortMode, setSortMode] = useState(SORT_MODES.DEFAULT);

    const topics = useMemo(
        () => (Array.isArray(data?.topics) ? data.topics : []),
        [data?.topics],
    );
    const totals = data?.totals || {};

    const aggregates = useMemo(() => {
        let totalPassages = 0;
        let totalPastQuestions = 0;
        let totalPracticeQuestions = 0;
        let masterySum = 0;
        let masteryCount = 0;

        for (const t of topics) {
            totalPassages += t.passages?.count ?? 0;
            totalPastQuestions += t.past_paper_questions?.count ?? 0;
            totalPracticeQuestions += t.practice_questions?.count ?? 0;
            if (t.mastery?.accuracy_percentage != null && (t.mastery?.attempts ?? 0) > 0) {
                masterySum += Number(t.mastery.accuracy_percentage);
                masteryCount += 1;
            }
        }

        return {
            totalTopics: totals.topics ?? topics.length,
            totalPassages,
            totalPastQuestions,
            totalPracticeQuestions,
            avgMastery: masteryCount > 0 ? masterySum / masteryCount : null,
        };
    }, [topics, totals.topics]);

    const visibleTopics = useMemo(() => {
        const needle = searchQuery.trim().toLowerCase();
        const filtered = topics.filter((topic) => {
            const passageCount = topic.passages?.count ?? 0;
            const masteryMeta = getMasteryMeta(topic.mastery);

            if (filterMode === FILTER_MODES.NEEDS_MATERIAL && passageCount > 0) {
                return false;
            }
            if (
                filterMode === FILTER_MODES.WEAK_UNASSESSED &&
                masteryMeta.tone !== 'weak' &&
                masteryMeta.tone !== 'unassessed'
            ) {
                return false;
            }
            if (!needle) return true;
            return (topic.topic_title || '').toLowerCase().includes(needle);
        });

        if (sortMode === SORT_MODES.DEFAULT) return filtered;

        return [...filtered].sort((a, b) => {
            if (sortMode === SORT_MODES.MASTERY_ASC) {
                const aVal = a.mastery?.accuracy_percentage ?? -1;
                const bVal = b.mastery?.accuracy_percentage ?? -1;
                return aVal - bVal;
            }
            if (sortMode === SORT_MODES.MASTERY_DESC) {
                const aVal = a.mastery?.accuracy_percentage ?? -1;
                const bVal = b.mastery?.accuracy_percentage ?? -1;
                return bVal - aVal;
            }
            if (sortMode === SORT_MODES.PAST_DESC) {
                return (b.past_paper_questions?.count ?? 0) - (a.past_paper_questions?.count ?? 0);
            }
            if (sortMode === SORT_MODES.PASSAGES_DESC) {
                return (b.passages?.count ?? 0) - (a.passages?.count ?? 0);
            }
            return 0;
        });
    }, [topics, filterMode, searchQuery, sortMode]);

    if (isLoading) {
        return (
            <div className="priority-table-card p-4" aria-busy="true" aria-label="Loading curriculum knowledge map">
                <div className="placeholder-glow d-flex flex-column gap-3">
                    <span className="placeholder col-4 rounded" style={{ height: 24 }} />
                    <span className="placeholder col-12 rounded" style={{ height: 64 }} />
                    <span className="placeholder col-12 rounded" style={{ height: 52 }} />
                    <span className="placeholder col-12 rounded" style={{ height: 52 }} />
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="priority-table-card p-4">
                <ErrorState
                    title="Could not load Knowledge Map"
                    message={getAiErrorMessage(error, 'Unable to load consolidated course knowledge map.')}
                    onRetry={onRetry}
                />
            </div>
        );
    }

    if (topics.length === 0) {
        return (
            <div className="priority-table-card p-5 text-center">
                <EmptyState
                    icon="bi-diagram-3"
                    title="No syllabus topics in Knowledge Map yet"
                    message="Add or extract syllabus topics to unify lecture passages, past papers, practice drills, and mastery."
                    action={
                        <Link
                            to={coursePath(courseId, COURSE_TAB.SYLLABUS)}
                            className="btn btn-sm btn-primary d-inline-flex align-items-center gap-2"
                        >
                            <span>Go to Syllabus</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                    }
                />
            </div>
        );
    }

    return (
        <div>
            {/* A. Header & Aggregate Metric Ribbon */}
            <div className="kmap-header-card">
                <div className="kmap-header-card__top">
                    <div className="min-w-0">
                        <h2 className="kmap-header-card__title">
                            Course Curriculum Knowledge Map
                        </h2>
                        <p className="kmap-header-card__subtitle">
                            Consolidated topic matrix joining linked lecture passages, past-paper questions, practice drills, and mastery.
                        </p>
                    </div>

                    <div className="kmap-metric-ribbon">
                        <span className="kmap-metric-chip">
                            <i className="bi bi-book text-primary" aria-hidden="true" />
                            <span>{aggregates.totalTopics} Syllabus Topics</span>
                        </span>
                        <span className="kmap-metric-chip">
                            <i className="bi bi-link-45deg" style={{ color: '#712AE2' }} aria-hidden="true" />
                            <span>{aggregates.totalPassages} Linked Passages</span>
                        </span>
                        <span className="kmap-metric-chip">
                            <i className="bi bi-journal-text text-danger" aria-hidden="true" />
                            <span>{aggregates.totalPastQuestions} Past-Paper Qs</span>
                        </span>
                        <span className="kmap-metric-chip">
                            <i className="bi bi-lightning-charge text-primary" aria-hidden="true" />
                            <span>{aggregates.totalPracticeQuestions} Practice Qs</span>
                        </span>
                        <span className="kmap-metric-chip is-highlight">
                            <i className="bi bi-bar-chart-fill" aria-hidden="true" />
                            <span>
                                Avg Mastery:{' '}
                                {aggregates.avgMastery != null
                                    ? formatPercent(aggregates.avgMastery)
                                    : '—'}
                            </span>
                        </span>
                    </div>
                </div>

                {/* B. Filter & Sort Toolbar */}
                <div className="kmap-toolbar">
                    <div className="kmap-filter-pills" role="group" aria-label="Filter knowledge map topics">
                        <button
                            type="button"
                            className={`kmap-filter-pill ${filterMode === FILTER_MODES.ALL ? 'is-active' : ''}`}
                            aria-pressed={filterMode === FILTER_MODES.ALL}
                            onClick={() => setFilterMode(FILTER_MODES.ALL)}
                        >
                            <span>All Topics</span>
                        </button>
                        <button
                            type="button"
                            className={`kmap-filter-pill ${filterMode === FILTER_MODES.NEEDS_MATERIAL ? 'is-active' : ''}`}
                            aria-pressed={filterMode === FILTER_MODES.NEEDS_MATERIAL}
                            onClick={() => setFilterMode(FILTER_MODES.NEEDS_MATERIAL)}
                        >
                            <span>Needs Material (0 Passages)</span>
                        </button>
                        <button
                            type="button"
                            className={`kmap-filter-pill ${filterMode === FILTER_MODES.WEAK_UNASSESSED ? 'is-active' : ''}`}
                            aria-pressed={filterMode === FILTER_MODES.WEAK_UNASSESSED}
                            onClick={() => setFilterMode(FILTER_MODES.WEAK_UNASSESSED)}
                        >
                            <span>Weak / Unassessed</span>
                        </button>
                    </div>

                    <div className="kmap-toolbar__controls">
                        <div className="kmap-search-input">
                            <i className="bi bi-search" aria-hidden="true" />
                            <input
                                type="search"
                                className="form-control"
                                placeholder="Filter topics..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                aria-label="Filter knowledge map topics"
                            />
                        </div>

                        <select
                            className="form-select kmap-sort-select"
                            value={sortMode}
                            onChange={(e) => setSortMode(e.target.value)}
                            aria-label="Sort knowledge map topics"
                        >
                            <option value={SORT_MODES.DEFAULT}>Default Order</option>
                            <option value={SORT_MODES.MASTERY_ASC}>Mastery (Low to High)</option>
                            <option value={SORT_MODES.MASTERY_DESC}>Mastery (High to Low)</option>
                            <option value={SORT_MODES.PAST_DESC}>Most Past-Paper Qs</option>
                            <option value={SORT_MODES.PASSAGES_DESC}>Most Linked Passages</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* C. Desktop Matrix Table (>= 992px) & Mobile Cards (< 992px) */}
            <div className="priority-table-card">
                {visibleTopics.length === 0 ? (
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
                            <table className="table align-middle mb-0 kmap-table">
                                <thead>
                                    <tr>
                                        <th style={{ width: '26%' }}>TOPIC</th>
                                        <th style={{ width: '16%' }}>LECTURE GROUNDING</th>
                                        <th style={{ width: '15%' }}>PAST-PAPER QUESTIONS</th>
                                        <th style={{ width: '15%' }}>PRACTICE DRILLS</th>
                                        <th style={{ width: '18%' }}>MASTERY LEVEL</th>
                                        <th style={{ width: '10%' }} className="text-end">ACTIONS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visibleTopics.map((topic, idx) => {
                                        const passageCount = topic.passages?.count ?? 0;
                                        const pastCount = topic.past_paper_questions?.count ?? 0;
                                        const practiceCount = topic.practice_questions?.count ?? 0;
                                        const masteryMeta = getMasteryMeta(topic.mastery);
                                        const isSelected = selectedTopicId === topic.topic_id;
                                        const indexNum = String(idx + 1).padStart(2, '0');

                                        return (
                                            <tr
                                                key={topic.topic_id}
                                                className={isSelected ? 'is-selected' : ''}
                                            >
                                                <td>
                                                    <div className="d-flex align-items-start gap-2 min-w-0">
                                                        <span className={`kmap-index-badge is-${masteryMeta.tone}`}>
                                                            {indexNum}
                                                        </span>
                                                        <span className="kmap-topic-title">
                                                            {topic.topic_title}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    {passageCount === 0 ? (
                                                        <span className="kmap-grounding-empty">
                                                            <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
                                                            <span>0 Passages Linked</span>
                                                        </span>
                                                    ) : (
                                                        <span className="kmap-count-text">
                                                            {passageCount} {passageCount === 1 ? 'Passage' : 'Passages'}
                                                        </span>
                                                    )}
                                                </td>
                                                <td>
                                                    <span className={`kmap-count-text ${pastCount === 0 ? 'is-zero' : ''}`}>
                                                        {pastCount} {pastCount === 1 ? 'Question' : 'Questions'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="d-flex flex-column">
                                                        <span className={`kmap-count-text ${practiceCount === 0 ? 'is-zero' : ''}`}>
                                                            {practiceCount} {practiceCount === 1 ? 'Question' : 'Questions'}
                                                        </span>
                                                        <span className="kmap-subtext">
                                                            {masteryMeta.pctText !== '—'
                                                                ? `${masteryMeta.pctText} accuracy`
                                                                : 'Not yet practised'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="d-flex flex-column gap-2">
                                                        <div className="d-flex align-items-center justify-content-between gap-2">
                                                            <span className={`kmap-mastery-badge is-${masteryMeta.tone}`}>
                                                                {masteryMeta.label}
                                                            </span>
                                                            <span className="fw-bold text-dark" style={{ fontSize: '0.78rem' }}>
                                                                {masteryMeta.pctText}
                                                            </span>
                                                        </div>
                                                        <div className="kmap-mastery-track" aria-hidden="true">
                                                            <div
                                                                className={`kmap-mastery-fill is-${masteryMeta.tone}`}
                                                                style={{ width: `${masteryMeta.barWidth}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="text-end">
                                                    <button
                                                        type="button"
                                                        className={`kmap-inspect-btn ${isSelected ? 'is-active' : ''}`}
                                                        onClick={() => onInspectTopic?.(topic.topic_id)}
                                                    >
                                                        <span>Inspect</span>
                                                        <i className="bi bi-arrow-right" aria-hidden="true" />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                                <tfoot>
                                    <tr className="kmap-totals-row">
                                        <td>
                                            <div className="fw-bold text-dark" style={{ fontSize: '0.8125rem' }}>
                                                Total Corpus Distribution
                                            </div>
                                            <div className="kmap-subtext fw-normal">
                                                {aggregates.totalTopics} Syllabus Topics
                                            </div>
                                        </td>
                                        <td className="fw-bold text-primary" style={{ fontSize: '0.8125rem' }}>
                                            {aggregates.totalPassages} {aggregates.totalPassages === 1 ? 'Passage' : 'Passages'}
                                        </td>
                                        <td className="fw-bold text-dark" style={{ fontSize: '0.8125rem' }}>
                                            {aggregates.totalPastQuestions} Past-Paper Qs
                                        </td>
                                        <td className="fw-bold text-dark" style={{ fontSize: '0.8125rem' }}>
                                            {aggregates.totalPracticeQuestions} Practice Qs
                                        </td>
                                        <td colSpan={2}>
                                            <span className="fw-bold text-primary" style={{ fontSize: '0.8125rem' }}>
                                                Avg:{' '}
                                                {aggregates.avgMastery != null
                                                    ? formatPercent(aggregates.avgMastery)
                                                    : '—'}
                                            </span>
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>

                        {/* D. Mobile & Tablet Cards (< 992px) */}
                        <div className="d-lg-none priority-mobile-list">
                            {visibleTopics.map((topic) => {
                                const passageCount = topic.passages?.count ?? 0;
                                const pastCount = topic.past_paper_questions?.count ?? 0;
                                const practiceCount = topic.practice_questions?.count ?? 0;
                                const masteryMeta = getMasteryMeta(topic.mastery);
                                const isSelected = selectedTopicId === topic.topic_id;

                                return (
                                    <div key={topic.topic_id} className="priority-mobile-card">
                                        <div className="kmap-topic-title mb-2">
                                            {topic.topic_title}
                                        </div>

                                        <div className="d-flex align-items-center justify-content-between gap-2 mb-1.5">
                                            <span className={`kmap-mastery-badge is-${masteryMeta.tone}`}>
                                                {masteryMeta.label}
                                            </span>
                                            <span className="fw-bold text-dark text-sm">
                                                {masteryMeta.pctText}
                                            </span>
                                        </div>
                                        <div className="kmap-mastery-track mb-3" aria-hidden="true">
                                            <div
                                                className={`kmap-mastery-fill is-${masteryMeta.tone}`}
                                                style={{ width: `${masteryMeta.barWidth}%` }}
                                            />
                                        </div>

                                        <div className="kmap-mobile-counts">
                                            <div>
                                                <div className="text-muted" style={{ fontSize: '0.7rem' }}>Passages</div>
                                                <div className={`fw-bold text-sm ${passageCount === 0 ? 'text-danger' : 'text-dark'}`}>
                                                    {passageCount}
                                                </div>
                                            </div>
                                            <div>
                                                <div className="text-muted" style={{ fontSize: '0.7rem' }}>Past Qs</div>
                                                <div className="fw-bold text-dark text-sm">{pastCount}</div>
                                            </div>
                                            <div>
                                                <div className="text-muted" style={{ fontSize: '0.7rem' }}>Practice</div>
                                                <div className="fw-bold text-dark text-sm">{practiceCount}</div>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            className={`kmap-inspect-btn w-100 justify-content-center mt-3 ${isSelected ? 'is-active' : ''}`}
                                            style={{ minHeight: 38 }}
                                            onClick={() => onInspectTopic?.(topic.topic_id)}
                                        >
                                            <span>Inspect</span>
                                            <i className="bi bi-arrow-right" aria-hidden="true" />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
