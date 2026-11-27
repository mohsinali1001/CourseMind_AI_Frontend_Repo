import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '@/components/shared/EmptyState';
import ErrorState from '@/components/shared/ErrorState';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { getAiErrorMessage } from '@/utils/aiErrors';
import { formatUnknownGapType, GAP_SEVERITY_WEIGHT } from '../constants';
import GapActionButton from './GapActionButton';

const SEVERITY_FILTERS = {
    ALL: 'all',
    CRITICAL_HIGH: 'critical-high',
    MEDIUM: 'medium',
    LOW_OTHER: 'low-other',
};

function getSeverityInfo(severity) {
    const raw = typeof severity === 'string' ? severity.toLowerCase().trim() : '';
    if (raw === 'critical') {
        return { label: 'Critical', icon: 'bi-exclamation-octagon-fill', tone: 'critical', bucket: SEVERITY_FILTERS.CRITICAL_HIGH };
    }
    if (raw === 'high') {
        return { label: 'High', icon: 'bi-exclamation-triangle-fill', tone: 'high', bucket: SEVERITY_FILTERS.CRITICAL_HIGH };
    }
    if (raw === 'medium' || raw === 'moderate') {
        return { label: 'Medium', icon: 'bi-info-circle-fill', tone: 'medium', bucket: SEVERITY_FILTERS.MEDIUM };
    }
    if (raw === 'low') {
        return { label: 'Low', icon: 'bi-bell', tone: 'low', bucket: SEVERITY_FILTERS.LOW_OTHER };
    }
    return {
        label: severity ? String(severity) : 'Notice',
        icon: 'bi-info-circle',
        tone: 'neutral',
        bucket: SEVERITY_FILTERS.LOW_OTHER,
    };
}

function getFallbackRecommendation(gapType) {
    if (gapType === 'no_material' || gapType === 'thin_material') {
        return 'Link lecture slides or upload course documents to strengthen AI grounding for this topic.';
    }
    if (gapType === 'material_but_no_practice' || gapType === 'often_examined_but_weak') {
        return 'Launch a targeted practice drill on this topic to build exam readiness.';
    }
    if (gapType === 'never_assessed') {
        return 'Start a quick assessment to establish a mastery baseline for this topic.';
    }
    return 'Review this topic in your syllabus or practice workspace.';
}

/**
 * Diagnostic Curriculum Gaps view: severity-sorted gap cards with real counts,
 * resilient unknown gap_type handling, and deterministic action routing.
 */
export default function GapList({
    courseId,
    data,
    onOpenLinkDrawer,
    isLoading,
    isError,
    error,
    onRetry,
}) {
    const [severityFilter, setSeverityFilter] = useState(SEVERITY_FILTERS.ALL);
    const [searchQuery, setSearchQuery] = useState('');

    const sortedGaps = useMemo(() => {
        const raw = Array.isArray(data)
            ? data
            : Array.isArray(data?.gaps)
                ? data.gaps
                : Array.isArray(data?.items)
                    ? data.items
                    : [];

        return raw
            .map((gap, index) => ({ gap, index }))
            .sort((a, b) => {
                const sevA = typeof a.gap?.severity === 'string' ? a.gap.severity.toLowerCase().trim() : '';
                const sevB = typeof b.gap?.severity === 'string' ? b.gap.severity.toLowerCase().trim() : '';
                const rankA = GAP_SEVERITY_WEIGHT[sevA] ?? 4;
                const rankB = GAP_SEVERITY_WEIGHT[sevB] ?? 4;
                if (rankA !== rankB) return rankA - rankB;
                return a.index - b.index;
            })
            .map((entry) => entry.gap);
    }, [data]);

    const counts = useMemo(() => {
        let criticalHigh = 0;
        let medium = 0;
        let lowOther = 0;
        for (const gap of sortedGaps) {
            const { bucket } = getSeverityInfo(gap.severity);
            if (bucket === SEVERITY_FILTERS.CRITICAL_HIGH) criticalHigh += 1;
            else if (bucket === SEVERITY_FILTERS.MEDIUM) medium += 1;
            else lowOther += 1;
        }
        return {
            total: sortedGaps.length,
            criticalHigh,
            medium,
            lowOther,
        };
    }, [sortedGaps]);

    const filteredGaps = useMemo(() => {
        const needle = searchQuery.trim().toLowerCase();
        return sortedGaps.filter((gap) => {
            const { bucket } = getSeverityInfo(gap.severity);
            if (severityFilter !== SEVERITY_FILTERS.ALL && bucket !== severityFilter) {
                return false;
            }
            if (!needle) return true;
            const title = (gap.topic_title || '').toLowerCase();
            const reason = (gap.reason || '').toLowerCase();
            const gapType = (gap.gap_type || '').toLowerCase();
            return title.includes(needle) || reason.includes(needle) || gapType.includes(needle);
        });
    }, [sortedGaps, severityFilter, searchQuery]);

    if (isLoading) {
        return (
            <div className="d-flex flex-column gap-3" aria-busy="true" aria-label="Loading diagnostic curriculum gaps">
                <div className="gaps-hero-card placeholder-glow">
                    <span className="placeholder col-3 rounded mb-2" style={{ height: 20 }} />
                    <span className="placeholder col-5 rounded mb-3" style={{ height: 26 }} />
                    <div className="gaps-summary-grid">
                        {[1, 2, 3, 4].map((n) => (
                            <span key={n} className="placeholder col-12 rounded" style={{ height: 68 }} />
                        ))}
                    </div>
                </div>
                {[1, 2, 3].map((item) => (
                    <div key={item} className="gaps-card placeholder-glow">
                        <span className="placeholder col-7 rounded" style={{ height: 68 }} />
                        <span className="placeholder col-2 rounded" style={{ height: 36 }} />
                    </div>
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="priority-table-card p-4">
                <ErrorState
                    title="Could not load curriculum gaps"
                    message={getAiErrorMessage(error, 'Unable to analyze curriculum and preparation gaps.')}
                    onRetry={onRetry}
                />
            </div>
        );
    }

    if (sortedGaps.length === 0) {
        return (
            <div className="priority-table-card p-5 text-center">
                <EmptyState
                    icon="bi-shield-check"
                    title="No curriculum gaps detected"
                    message="Your syllabus topics have supporting materials and practice coverage."
                    action={
                        <Link
                            to={coursePath(courseId, COURSE_TAB.PRACTICE)}
                            className="btn btn-sm btn-primary d-inline-flex align-items-center gap-2"
                        >
                            <span>Go to Practice</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                    }
                />
            </div>
        );
    }

    return (
        <div>
            {/* 2. Diagnostic Gaps Header & Real Severity Summary Strip */}
            <div className="gaps-hero-card">
                <span className="gaps-hero-card__eyebrow">
                    <i className="bi bi-radar" aria-hidden="true" />
                    <span>Deficiency Radar</span>
                </span>
                <h2 className="gaps-hero-card__title">Diagnostic Curriculum Gaps</h2>
                <p className="gaps-hero-card__subtitle">
                    Identified resource deficiencies, unpractised topics, and exam vulnerabilities sorted by severity.
                </p>

                <div className="gaps-summary-grid">
                    <div className="gaps-summary-tile is-total">
                        <span className="gaps-summary-tile__label">Total Gaps</span>
                        <span className="gaps-summary-tile__value">{counts.total}</span>
                    </div>
                    <div className="gaps-summary-tile is-critical">
                        <span className="gaps-summary-tile__label">Critical / High</span>
                        <span className="gaps-summary-tile__value">{counts.criticalHigh}</span>
                    </div>
                    <div className="gaps-summary-tile is-medium">
                        <span className="gaps-summary-tile__label">Medium</span>
                        <span className="gaps-summary-tile__value">{counts.medium}</span>
                    </div>
                    <div className="gaps-summary-tile is-low">
                        <span className="gaps-summary-tile__label">Low / Notices</span>
                        <span className="gaps-summary-tile__value">{counts.lowOther}</span>
                    </div>
                </div>
            </div>

            {/* 3. Severity Filter & Search Toolbar */}
            <div className="gaps-toolbar-card">
                <div className="coverage-filter-pills" role="group" aria-label="Filter gaps by severity">
                    <button
                        type="button"
                        className={`gaps-filter-btn ${severityFilter === SEVERITY_FILTERS.ALL ? 'is-active' : ''}`}
                        aria-pressed={severityFilter === SEVERITY_FILTERS.ALL}
                        onClick={() => setSeverityFilter(SEVERITY_FILTERS.ALL)}
                    >
                        <span>All Severities ({counts.total})</span>
                    </button>
                    <button
                        type="button"
                        className={`gaps-filter-btn ${severityFilter === SEVERITY_FILTERS.CRITICAL_HIGH ? 'is-active' : ''}`}
                        aria-pressed={severityFilter === SEVERITY_FILTERS.CRITICAL_HIGH}
                        onClick={() => setSeverityFilter(SEVERITY_FILTERS.CRITICAL_HIGH)}
                    >
                        <span>Critical / High ({counts.criticalHigh})</span>
                    </button>
                    <button
                        type="button"
                        className={`gaps-filter-btn ${severityFilter === SEVERITY_FILTERS.MEDIUM ? 'is-active' : ''}`}
                        aria-pressed={severityFilter === SEVERITY_FILTERS.MEDIUM}
                        onClick={() => setSeverityFilter(SEVERITY_FILTERS.MEDIUM)}
                    >
                        <span>Medium ({counts.medium})</span>
                    </button>
                    <button
                        type="button"
                        className={`gaps-filter-btn ${severityFilter === SEVERITY_FILTERS.LOW_OTHER ? 'is-active' : ''}`}
                        aria-pressed={severityFilter === SEVERITY_FILTERS.LOW_OTHER}
                        onClick={() => setSeverityFilter(SEVERITY_FILTERS.LOW_OTHER)}
                    >
                        <span>Low / Other ({counts.lowOther})</span>
                    </button>
                </div>

                <div className="gaps-search-input">
                    <i className="bi bi-search" aria-hidden="true" />
                    <input
                        type="search"
                        className="form-control"
                        placeholder="Search topic, finding, or type..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        aria-label="Search diagnostic curriculum gaps"
                    />
                </div>
            </div>

            {/* 4. Severity-Sorted Gap Cards */}
            {filteredGaps.length === 0 ? (
                <div className="priority-table-card p-4 text-center">
                    <EmptyState
                        icon="bi-funnel"
                        title="No gaps match your filter"
                        message="Try clearing your search or selecting All Severities."
                    />
                </div>
            ) : (
                <div className="gaps-list-stack">
                    {filteredGaps.map((gap, idx) => {
                        const sev = getSeverityInfo(gap.severity);
                        const typeMeta = formatUnknownGapType(gap.gap_type);
                        const recommendation = gap.recommended_action || getFallbackRecommendation(gap.gap_type);

                        return (
                            <article
                                key={gap.id || `${gap.topic_id || 'topic'}-${gap.gap_type || 'gap'}-${idx}`}
                                className={`gaps-card is-${sev.tone}`}
                            >
                                <div className="gaps-card__content">
                                    <div className="gaps-card__badges">
                                        <span className={`gaps-type-pill is-${typeMeta.tone}`}>
                                            <span>{typeMeta.label}</span>
                                        </span>
                                        <span className={`gaps-severity-pill is-${sev.tone}`}>
                                            <i className={`bi ${sev.icon}`} aria-hidden="true" />
                                            <span>{sev.label}</span>
                                        </span>
                                    </div>

                                    <h3 className="gaps-card__title">
                                        {gap.topic_title || 'Course Topic'}
                                    </h3>

                                    {gap.reason && (
                                        <p className="gaps-card__finding">
                                            <strong>Diagnostic Finding:</strong> {gap.reason}
                                        </p>
                                    )}

                                    <div className="gaps-recommendation-box">
                                        <i className="bi bi-lightbulb-fill text-primary flex-shrink-0" style={{ marginTop: 2 }} aria-hidden="true" />
                                        <div className="min-w-0">
                                            <div className="gaps-recommendation-box__label">
                                                RECOMMENDED ACTION
                                            </div>
                                            <p className="gaps-recommendation-box__text">
                                                {recommendation}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="gaps-card__actions">
                                    <GapActionButton
                                        gap={gap}
                                        courseId={courseId}
                                        onOpenLinkDrawer={onOpenLinkDrawer}
                                    />
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
