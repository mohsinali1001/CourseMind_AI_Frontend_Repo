import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { formatPercent } from '@/utils/formatPercent';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { COVERAGE_LEVELS } from '../constants';

const STATUS_META = Object.freeze({
    [COVERAGE_LEVELS.NO_MATERIAL]: {
        label: 'No Material',
        icon: 'bi-exclamation-triangle-fill',
        className: 'is-no-material',
    },
    [COVERAGE_LEVELS.THIN]: {
        label: 'Thin Material',
        icon: 'bi-hourglass-split',
        className: 'is-thin',
    },
    [COVERAGE_LEVELS.ENOUGH]: {
        label: 'Enough Material',
        icon: 'bi-check-circle-fill',
        className: 'is-enough',
    },
});

function getStatusMeta(status) {
    return (
        STATUS_META[status] || {
            label: 'Unknown',
            icon: 'bi-dash-circle',
            className: 'is-neutral',
        }
    );
}

/**
 * Curriculum Material Coverage view: per-topic linked lecture passage counts
 * and coverage status (no_material, thin, enough) with Link Material triggers.
 */
export default function CoverageTable({
    courseId,
    data,
    onOpenLinkDrawer,
    isLoading,
    isError,
    error,
    onRetry,
}) {
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    const threshold = data?.threshold_for_enough ?? 3;
    const topics = useMemo(
        () => (Array.isArray(data?.topics) ? data.topics : []),
        [data?.topics],
    );

    const counts = useMemo(() => {
        let noMaterial = 0;
        let thin = 0;
        let enough = 0;
        for (const topic of topics) {
            if (topic.status === COVERAGE_LEVELS.NO_MATERIAL) noMaterial += 1;
            else if (topic.status === COVERAGE_LEVELS.THIN) thin += 1;
            else if (topic.status === COVERAGE_LEVELS.ENOUGH) enough += 1;
        }
        const total = topics.length;
        const pct = (n) => (total > 0 ? formatPercent((n / total) * 100) : '0');
        return {
            total,
            noMaterial,
            thin,
            enough,
            belowThreshold: noMaterial + thin,
            noMaterialPct: pct(noMaterial),
            thinPct: pct(thin),
            enoughPct: pct(enough),
        };
    }, [topics]);

    const filteredTopics = useMemo(() => {
        const needle = searchQuery.trim().toLowerCase();
        return topics.filter((topic) => {
            if (statusFilter !== 'all' && topic.status !== statusFilter) {
                return false;
            }
            if (!needle) return true;
            return (topic.topic_title || '').toLowerCase().includes(needle);
        });
    }, [topics, statusFilter, searchQuery]);

    if (isLoading) {
        return (
            <div className="priority-table-card p-4" aria-busy="true" aria-label="Loading curriculum material coverage">
                <div className="placeholder-glow d-flex flex-column gap-3">
                    <span className="placeholder col-4 rounded" style={{ height: 24 }} />
                    <span className="placeholder col-12 rounded" style={{ height: 72 }} />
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
                    title="Could not load curriculum coverage"
                    message={getAiErrorMessage(error, 'Unable to load topic material coverage.')}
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
                    title="No syllabus topics yet"
                    message="Create or extract syllabus topics first to evaluate lecture material coverage."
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

    const handleTriggerLink = (topic) => {
        onOpenLinkDrawer?.({
            id: topic.topic_id,
            title: topic.topic_title,
            coverageLevel: topic.status,
            linkedCount: topic.linked_chunk_count ?? 0,
        });
    };

    return (
        <div>
            {/* A. Header & Level Summary Strip */}
            <div className="coverage-header-card">
                <div className="min-w-0">
                    <h2 className="coverage-header-card__title">
                        Curriculum Material Coverage
                    </h2>
                    <p className="coverage-header-card__subtitle">
                        Diagnostic evaluation of linked lecture passages across {counts.total} syllabus topic{counts.total === 1 ? '' : 's'}.
                    </p>
                </div>

                <div className="coverage-summary-chips">
                    <span className="coverage-summary-chip is-all">
                        <span>All Topics ({counts.total})</span>
                    </span>
                    <span className="coverage-summary-chip is-no-material">
                        <span className="coverage-summary-dot" aria-hidden="true" />
                        <span>No Material ({counts.noMaterial} &bull; {counts.noMaterialPct}%)</span>
                    </span>
                    <span className="coverage-summary-chip is-thin">
                        <span className="coverage-summary-dot" aria-hidden="true" />
                        <span>Thin ({counts.thin} &bull; {counts.thinPct}%)</span>
                    </span>
                    <span className="coverage-summary-chip is-enough">
                        <span className="coverage-summary-dot" aria-hidden="true" />
                        <span>Enough ({counts.enough} &bull; {counts.enoughPct}%)</span>
                    </span>
                </div>
            </div>

            {/* B. Filter Pills & Quick Search Toolbar */}
            <div className="coverage-toolbar-row">
                <div className="coverage-filter-pills" role="group" aria-label="Filter coverage by status">
                    <button
                        type="button"
                        className={`coverage-filter-pill ${statusFilter === 'all' ? 'is-active' : ''}`}
                        aria-pressed={statusFilter === 'all'}
                        onClick={() => setStatusFilter('all')}
                    >
                        <span>All Topics ({counts.total})</span>
                    </button>
                    <button
                        type="button"
                        className={`coverage-filter-pill ${statusFilter === COVERAGE_LEVELS.NO_MATERIAL ? 'is-active' : ''}`}
                        aria-pressed={statusFilter === COVERAGE_LEVELS.NO_MATERIAL}
                        onClick={() => setStatusFilter(COVERAGE_LEVELS.NO_MATERIAL)}
                    >
                        <i className="bi bi-exclamation-triangle-fill text-danger" aria-hidden="true" />
                        <span>No Material ({counts.noMaterial})</span>
                    </button>
                    <button
                        type="button"
                        className={`coverage-filter-pill ${statusFilter === COVERAGE_LEVELS.THIN ? 'is-active' : ''}`}
                        aria-pressed={statusFilter === COVERAGE_LEVELS.THIN}
                        onClick={() => setStatusFilter(COVERAGE_LEVELS.THIN)}
                    >
                        <i className="bi bi-hourglass-split" style={{ color: '#712AE2' }} aria-hidden="true" />
                        <span>Thin Material ({counts.thin})</span>
                    </button>
                    <button
                        type="button"
                        className={`coverage-filter-pill ${statusFilter === COVERAGE_LEVELS.ENOUGH ? 'is-active' : ''}`}
                        aria-pressed={statusFilter === COVERAGE_LEVELS.ENOUGH}
                        onClick={() => setStatusFilter(COVERAGE_LEVELS.ENOUGH)}
                    >
                        <i className="bi bi-check-circle-fill text-primary" aria-hidden="true" />
                        <span>Enough Material ({counts.enough})</span>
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
                        aria-label="Search curriculum coverage topics"
                    />
                </div>
            </div>

            {/* C. Desktop Table (>= 992px) & Mobile Stacked Cards (< 992px) */}
            <div className="priority-table-card">
                {filteredTopics.length === 0 ? (
                    <div className="p-4 text-center">
                        <EmptyState
                            icon="bi-funnel"
                            title="No matching topics"
                            message="Try clearing your search or selecting All Topics."
                        />
                    </div>
                ) : (
                    <>
                        <div className="d-none d-lg-block">
                            <table className="table align-middle mb-0 coverage-table">
                                <thead>
                                    <tr>
                                        <th style={{ width: '42%' }}>TOPIC</th>
                                        <th style={{ width: '22%' }}>COVERAGE STATUS</th>
                                        <th style={{ width: '18%' }}>LINKED PASSAGES</th>
                                        <th style={{ width: '18%' }} className="text-end">ACTIONS</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredTopics.map((topic) => {
                                        const statusMeta = getStatusMeta(topic.status);
                                        const linkedCount = topic.linked_chunk_count ?? 0;

                                        return (
                                            <tr key={topic.topic_id}>
                                                <td>
                                                    <div className="coverage-topic-title">
                                                        {topic.topic_title}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={`coverage-status-badge ${statusMeta.className}`}>
                                                        <i className={`bi ${statusMeta.icon}`} aria-hidden="true" />
                                                        <span>{statusMeta.label}</span>
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={linkedCount === 0 ? 'text-muted fw-semibold text-sm' : 'text-dark fw-semibold text-sm'}>
                                                        {linkedCount} {linkedCount === 1 ? 'Passage' : 'Passages'} Linked
                                                    </span>
                                                </td>
                                                <td className="text-end">
                                                    {linkedCount === 0 ? (
                                                        <button
                                                            type="button"
                                                            className="coverage-action-btn is-primary"
                                                            onClick={() => handleTriggerLink(topic)}
                                                        >
                                                            <i className="bi bi-link-45deg" aria-hidden="true" />
                                                            <span>Link Material</span>
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className="coverage-action-btn is-secondary"
                                                            onClick={() => handleTriggerLink(topic)}
                                                        >
                                                            <i className="bi bi-plus-lg" aria-hidden="true" />
                                                            <span>Link More</span>
                                                        </button>
                                                    )}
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
                                const statusMeta = getStatusMeta(topic.status);
                                const linkedCount = topic.linked_chunk_count ?? 0;

                                return (
                                    <div key={topic.topic_id} className="priority-mobile-card">
                                        <div className="d-flex flex-column align-items-start gap-2">
                                            <span className="coverage-topic-title">
                                                {topic.topic_title}
                                            </span>
                                            <span className={`coverage-status-badge ${statusMeta.className}`}>
                                                <i className={`bi ${statusMeta.icon}`} aria-hidden="true" />
                                                <span>{statusMeta.label}</span>
                                            </span>
                                        </div>

                                        <div className="mt-3 pt-2 border-top d-flex align-items-center justify-content-between text-sm">
                                            <span className="text-muted">Linked Passages</span>
                                            <span className="fw-semibold text-dark">
                                                {linkedCount} {linkedCount === 1 ? 'Passage' : 'Passages'} Linked
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            className={`coverage-action-btn w-100 justify-content-center mt-3 ${linkedCount === 0 ? 'is-primary' : 'is-secondary'}`}
                                            style={{ minHeight: 38 }}
                                            onClick={() => handleTriggerLink(topic)}
                                        >
                                            <i className={`bi ${linkedCount === 0 ? 'bi-link-45deg' : 'bi-plus-lg'}`} aria-hidden="true" />
                                            <span>{linkedCount === 0 ? 'Link Material' : 'Link More'}</span>
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>

            {/* D. Coverage Footnote Banner */}
            <div className="coverage-footnote-banner">
                <div className="d-flex align-items-center gap-2 min-w-0">
                    <i className="bi bi-info-circle-fill text-primary flex-shrink-0" aria-hidden="true" />
                    <span className="text-muted" style={{ fontSize: '0.8125rem' }}>
                        Topics with &lt; {threshold} linked passages may have limited grounding for AI chat and practice generation.
                    </span>
                </div>
                <span className="coverage-footnote-banner__count">
                    {counts.belowThreshold} {counts.belowThreshold === 1 ? 'Topic' : 'Topics'} Below Threshold
                </span>
            </div>
        </div>
    );
}
