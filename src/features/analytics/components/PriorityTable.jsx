import { Fragment, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import TopicFrequencyNotice from './TopicFrequencyNotice';
import PriorityFactorBreakdown from './PriorityFactorBreakdown';
import { PRIORITY_LEVELS } from '../constants';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { formatPercent } from '@/utils/formatPercent';
import { getAiErrorMessage } from '@/utils/aiErrors';

function getPriorityMeta(level, score) {
    const normalized = (level || '').toLowerCase();
    const numeric = Number(score) || 0;
    if (normalized === PRIORITY_LEVELS.HIGH || (!normalized && numeric >= 70)) {
        return { key: 'high', label: 'High Priority', badgeClass: 'is-high', barClass: 'is-high' };
    }
    if (normalized === PRIORITY_LEVELS.MEDIUM || (!normalized && numeric >= 40)) {
        return { key: 'medium', label: 'Medium', badgeClass: 'is-medium', barClass: 'is-medium' };
    }
    return { key: 'low', label: 'Low', badgeClass: 'is-low', barClass: 'is-low' };
}

/**
 * PriorityTable - Displays curriculum priority ranking with tier filters,
 * expandable algorithmic factor breakdowns, reliability notice, and Evidence action.
 */
export function PriorityTable({
    courseId,
    data = null,
    courseHasFrequencyData = true,
    selectedTopicId = null,
    onSelectTopic,
    isLoading = false,
    isError = false,
    error = null,
    onRetry,
}) {
    const [tierFilter, setTierFilter] = useState('all');
    const [expandedIds, setExpandedIds] = useState(() => new Set());

    const topics = useMemo(() => {
        if (Array.isArray(data?.topics)) return data.topics;
        if (Array.isArray(data?.rankings)) return data.rankings;
        return [];
    }, [data]);

    const weights = data?.weights || {};
    const freqPct = formatPercent((weights.frequency ?? 0.4) * 100, { fallback: '40%' });
    const marksPct = formatPercent((weights.marks ?? 0.25) * 100, { fallback: '25%' });
    const syllabusPct = formatPercent(
        (weights.syllabus_weight ?? weights.syllabus ?? 0.2) * 100,
        { fallback: '20%' }
    );
    const masteryPct = formatPercent((weights.mastery ?? 0.15) * 100, { fallback: '15%' });

    const counts = useMemo(() => {
        let high = 0;
        let medium = 0;
        let low = 0;
        topics.forEach((t) => {
            const meta = getPriorityMeta(t.priority_level, t.priority_score);
            if (meta.key === 'high') high += 1;
            else if (meta.key === 'medium') medium += 1;
            else low += 1;
        });
        return { all: topics.length, high, medium, low };
    }, [topics]);

    const filteredTopics = useMemo(() => {
        if (tierFilter === 'all') return topics;
        return topics.filter(
            (t) => getPriorityMeta(t.priority_level, t.priority_score).key === tierFilter
        );
    }, [topics, tierFilter]);

    const isReliable =
        courseHasFrequencyData &&
        data?.is_reliable !== false &&
        !(topics.length > 0 && topics.every((t) => t.data_sufficient === false));

    const toggleExpand = (topicId) => {
        setExpandedIds((prev) => {
            const next = new Set(prev);
            if (next.has(topicId)) next.delete(topicId);
            else next.add(topicId);
            return next;
        });
    };

    if (isLoading) {
        return (
            <div className="priority-table-card p-4" aria-busy="true" aria-label="Loading priority ranking">
                {[1, 2, 3, 4].map((idx) => (
                    <div key={idx} className="d-flex align-items-center justify-content-between gap-3 py-3 border-bottom border-light-subtle">
                        <div className="cm-skeleton rounded-2" style={{ width: '38%', height: 16 }} />
                        <div className="cm-skeleton rounded-pill" style={{ width: '24%', height: 14 }} />
                        <div className="cm-skeleton rounded-2" style={{ width: '16%', height: 14 }} />
                    </div>
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <ErrorState
                title="Could not load priority ranking"
                message={getAiErrorMessage(error)}
                onRetry={onRetry}
            />
        );
    }

    if (topics.length === 0) {
        return (
            <div className="priority-table-card p-5 text-center">
                <EmptyState
                    icon="bi-diagram-3"
                    title="No syllabus topics to rank yet"
                    message="Build your syllabus topic tree first to compute multi-factor priority rankings."
                    action={
                        <Link
                            to={coursePath(courseId, COURSE_TAB.SYLLABUS)}
                            className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1.5"
                        >
                            <i className="bi bi-diagram-3" aria-hidden="true" />
                            <span>Go to Syllabus</span>
                        </Link>
                    }
                />
            </div>
        );
    }

    return (
        <div className="d-flex flex-column gap-3">
            {!isReliable && <TopicFrequencyNotice courseId={courseId} />}

            {/* Header & Tier Filter Card */}
            <div className="priority-header-card">
                <div className="d-flex flex-column flex-lg-row align-items-start align-items-lg-center justify-content-between gap-3">
                    <div className="min-w-0">
                        <h2 className="h6 fw-bold text-dark mb-1">Curriculum Priority Ranking</h2>
                        <p className="text-secondary text-xs mb-0">
                            Topics ranked by past-exam frequency, marks weight, syllabus depth, and mastery deficit.
                        </p>
                    </div>

                    <div className="priority-formula-pill">
                        <i className="bi bi-calculator text-primary" aria-hidden="true" />
                        <span>
                            Freq {freqPct} • Marks {marksPct} • Syllabus {syllabusPct} • Mastery {masteryPct}
                        </span>
                    </div>
                </div>

                {/* Tier Filter Bar */}
                <div className="priority-tier-bar">
                    <button
                        type="button"
                        onClick={() => setTierFilter('all')}
                        className={`priority-tier-btn ${tierFilter === 'all' ? 'is-active' : ''}`}
                    >
                        <span>All Topics ({counts.all})</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setTierFilter('high')}
                        className={`priority-tier-btn ${tierFilter === 'high' ? 'is-active' : ''}`}
                    >
                        <span className="priority-tier-dot is-high" aria-hidden="true" />
                        <span>High (≥70) [{counts.high}]</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setTierFilter('medium')}
                        className={`priority-tier-btn ${tierFilter === 'medium' ? 'is-active' : ''}`}
                    >
                        <span className="priority-tier-dot is-medium" aria-hidden="true" />
                        <span>Medium (40–69) [{counts.medium}]</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setTierFilter('low')}
                        className={`priority-tier-btn ${tierFilter === 'low' ? 'is-active' : ''}`}
                    >
                        <span className="priority-tier-dot is-low" aria-hidden="true" />
                        <span>Low (&lt;40) [{counts.low}]</span>
                    </button>
                </div>
            </div>

            {filteredTopics.length === 0 ? (
                <div className="priority-table-card p-4 text-center">
                    <p className="text-sm text-secondary mb-2">
                        No topics in this priority tier.
                    </p>
                    <button
                        type="button"
                        className="priority-tier-btn"
                        onClick={() => setTierFilter('all')}
                    >
                        Show All Topics
                    </button>
                </div>
            ) : (
                <div className="priority-table-card">
                    {/* Desktop Table (>= 992px) */}
                    <div className="d-none d-lg-block">
                        <table className="priority-table">
                            <thead>
                                <tr>
                                    <th scope="col" style={{ width: '42%' }}>Topic</th>
                                    <th scope="col" style={{ width: '26%' }}>Priority Level &amp; Score</th>
                                    <th scope="col" style={{ width: '20%' }}>Exam Occurrence</th>
                                    <th scope="col" style={{ width: '12%' }} className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTopics.map((topic) => {
                                    const id = topic.topic_id || topic.id;
                                    const score = Math.round(Number(topic.priority_score) || 0);
                                    const meta = getPriorityMeta(topic.priority_level, score);
                                    const isExpanded = expandedIds.has(id);
                                    const isSelected = selectedTopicId === id;
                                    const avgMarks = topic.factors?.average_question_marks;
                                    const branchNodes = topic.factors?.syllabus_branch_nodes;

                                    return (
                                        <Fragment key={id}>
                                            <tr className={isSelected ? 'is-selected' : ''}>
                                                <td>
                                                    <div className="fw-bold text-sm text-dark">
                                                        {topic.topic_title || 'Syllabus Topic'}
                                                    </div>
                                                    {branchNodes != null && (
                                                        <div className="text-2xs text-secondary mt-0.5">
                                                            {branchNodes} {branchNodes === 1 ? 'topic node' : 'topic nodes'} in branch
                                                        </div>
                                                    )}
                                                </td>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2 mb-1.5 flex-wrap">
                                                        <span className={`priority-level-badge ${meta.badgeClass}`}>
                                                            <span className={`priority-tier-dot ${meta.barClass}`} aria-hidden="true" />
                                                            <span>{meta.label}</span>
                                                        </span>
                                                        <span className="fw-bold text-sm text-dark">
                                                            {score}
                                                            <span className="text-2xs text-secondary fw-normal"> / 100</span>
                                                        </span>
                                                    </div>
                                                    <div className="priority-score-bar" aria-hidden="true">
                                                        <div
                                                            className={`priority-score-bar__fill ${meta.barClass}`}
                                                            style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                                                        />
                                                    </div>
                                                </td>
                                                <td>
                                                    {topic.data_sufficient === false ? (
                                                        <span className="text-2xs text-secondary">
                                                            Needs ≥ 2 ready past papers
                                                        </span>
                                                    ) : (
                                                        <div className="text-xs text-dark fw-semibold">
                                                            {avgMarks != null && Number(avgMarks) > 0
                                                                ? `Avg ${Number(avgMarks).toFixed(1)} marks`
                                                                : 'No exam questions mapped'}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="text-end text-nowrap">
                                                    <div className="d-inline-flex align-items-center justify-content-end gap-2">
                                                        <button
                                                            type="button"
                                                            className="priority-action-btn"
                                                            onClick={() => toggleExpand(id)}
                                                            aria-expanded={isExpanded}
                                                        >
                                                            <span>Factors</span>
                                                            <i
                                                                className={`bi bi-chevron-${isExpanded ? 'up' : 'down'}`}
                                                                aria-hidden="true"
                                                            />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="priority-evidence-btn"
                                                            onClick={() => onSelectTopic?.(id)}
                                                        >
                                                            <span>Evidence</span>
                                                            <i className="bi bi-arrow-right" aria-hidden="true" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                            {isExpanded && (
                                                <tr className="priority-breakdown-row">
                                                    <td colSpan={4} className="p-0 border-0">
                                                        <PriorityFactorBreakdown
                                                            factors={topic.factors}
                                                            weights={weights}
                                                        />
                                                    </td>
                                                </tr>
                                            )}
                                        </Fragment>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile & Tablet Card Stack (< 992px) */}
                    <div className="d-lg-none priority-mobile-list">
                        {filteredTopics.map((topic) => {
                            const id = topic.topic_id || topic.id;
                            const score = Math.round(Number(topic.priority_score) || 0);
                            const meta = getPriorityMeta(topic.priority_level, score);
                            const isExpanded = expandedIds.has(id);
                            const avgMarks = topic.factors?.average_question_marks;

                            return (
                                <div key={id} className="priority-mobile-card">
                                    <div className="fw-bold text-sm text-dark mb-2">
                                        {topic.topic_title || 'Syllabus Topic'}
                                    </div>

                                    <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                                        <span className={`priority-level-badge ${meta.badgeClass}`}>
                                            <span className={`priority-tier-dot ${meta.barClass}`} aria-hidden="true" />
                                            <span>{meta.label}</span>
                                        </span>
                                        <span className="fw-bold text-sm text-dark">
                                            {score} / 100
                                        </span>
                                    </div>

                                    <div className="priority-score-bar mb-2" style={{ maxWidth: '100%' }} aria-hidden="true">
                                        <div
                                            className={`priority-score-bar__fill ${meta.barClass}`}
                                            style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                                        />
                                    </div>

                                    <div className="text-2xs text-secondary mb-3">
                                        {topic.data_sufficient === false
                                            ? 'Needs ≥ 2 ready past papers for frequency'
                                            : avgMarks != null && Number(avgMarks) > 0
                                            ? `Avg ${Number(avgMarks).toFixed(1)} marks`
                                            : 'No exam questions mapped'}
                                    </div>

                                    <div className="d-flex align-items-center gap-2">
                                        <button
                                            type="button"
                                            className="priority-action-btn flex-grow-1 justify-content-center"
                                            style={{ minHeight: 38 }}
                                            onClick={() => toggleExpand(id)}
                                            aria-expanded={isExpanded}
                                        >
                                            <span>Factors</span>
                                            <i
                                                className={`bi bi-chevron-${isExpanded ? 'up' : 'down'}`}
                                                aria-hidden="true"
                                            />
                                        </button>
                                        <button
                                            type="button"
                                            className="priority-evidence-btn flex-grow-1 justify-content-center"
                                            style={{ minHeight: 38 }}
                                            onClick={() => onSelectTopic?.(id)}
                                        >
                                            <span>Evidence</span>
                                            <i className="bi bi-arrow-right" aria-hidden="true" />
                                        </button>
                                    </div>

                                    {isExpanded && (
                                        <div className="mt-3">
                                            <PriorityFactorBreakdown
                                                factors={topic.factors}
                                                weights={weights}
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

export default PriorityTable;
