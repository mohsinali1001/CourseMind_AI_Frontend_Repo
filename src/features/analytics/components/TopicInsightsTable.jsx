import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/ui/Button';
import TopicPerformanceBadge from './TopicPerformanceBadge';
import TopicInsightsMobileCard from './TopicInsightsMobileCard';
import { coursePath, COURSE_TAB } from '@/constants/routes';
import { PERFORMANCE_LABELS, SORT_OPTIONS, SORT_FIELDS } from '../constants';

/**
 * Organizes topics into structured curriculum units and standalone topics,
 * and calculates unit-level aggregated metrics for parent units.
 */
function organizeTopicCurriculum(rawTopics = []) {
    const topicMap = new Map();
    rawTopics.forEach((t) => topicMap.set(t.topic_id, { ...t, children: [] }));

    const units = [];
    const standaloneTopics = [];

    // Separate parent units and standalone topics
    rawTopics.forEach((t) => {
        const item = topicMap.get(t.topic_id);
        if (!t.parent_topic_id) {
            if (!t.is_leaf) {
                units.push(item);
            } else {
                standaloneTopics.push(item);
            }
        }
    });

    // Populate children inside parent units
    rawTopics.forEach((t) => {
        if (t.parent_topic_id && topicMap.has(t.parent_topic_id)) {
            const parent = topicMap.get(t.parent_topic_id);
            const item = topicMap.get(t.topic_id);
            item.parent_title = parent.topic_title;
            parent.children.push(item);
        }
    });

    // Compute unit-level aggregate metrics for each parent unit
    units.forEach((unit) => {
        unit.childCount = unit.children.length;
        unit.unitTotalAttempts = unit.children.reduce(
            (sum, c) => sum + (Number(c.attempted_questions) || 0),
            0
        );
        unit.unitTotalCorrect = unit.children.reduce(
            (sum, c) => sum + (Number(c.correct_answers) || 0),
            0
        );

        // Find latest practice across children
        const childrenWithPractice = unit.children.filter((c) => c.last_practised_at);
        if (childrenWithPractice.length > 0) {
            const sortedByDate = childrenWithPractice.slice().sort(
                (a, b) => new Date(b.last_practised_at) - new Date(a.last_practised_at)
            );
            unit.latestPracticeAt = sortedByDate[0].last_practised_at;
            unit.minDaysSincePractice = Math.min(
                ...childrenWithPractice.map((c) => c.days_since_practice ?? 9999)
            );
        } else {
            unit.latestPracticeAt = null;
            unit.minDaysSincePractice = null;
        }
    });

    return { units, standaloneTopics };
}

/**
 * Robust, production-grade Topic Insights Grid/Table.
 * Uses a unified CSS Grid architecture with strict column sizing,
 * zero horizontal scroll at 1076px desktop, and reliable button visibility.
 */
export default function TopicInsightsTable({
    courseId,
    topics = [],
    courseHasFrequencyData = false,
}) {
    const navigate = useNavigate();

    // ── Local Filter and Sort States ──────────────────────────────────────────
    const [search, setSearch] = useState('');
    const [performanceFilter, setPerformanceFilter] = useState('ALL');
    const [leafFilter, setLeafFilter] = useState('ALL'); // 'ALL' | 'LEAF_ONLY' | 'PARENT_ONLY'
    const [sortOption, setSortOption] = useState('tree'); // Default: Curriculum Hierarchy

    // ── Organize Curriculum ───────────────────────────────────────────────────
    const { units, standaloneTopics } = useMemo(
        () => organizeTopicCurriculum(topics),
        [topics]
    );

    const isHierarchyView = sortOption === 'tree';

    // ── Filter Predicate ──────────────────────────────────────────────────────
    const matchesFilter = (topic) => {
        const query = search.trim().toLowerCase();
        if (query) {
            const title = (topic.topic_title || '').toLowerCase();
            const parentTitle = (topic.parent_title || '').toLowerCase();
            if (!title.includes(query) && !parentTitle.includes(query)) return false;
        }

        if (performanceFilter !== 'ALL' && topic.performance_label !== performanceFilter) {
            return false;
        }

        if (leafFilter === 'LEAF_ONLY' && !topic.is_leaf) return false;
        if (leafFilter === 'PARENT_ONLY' && topic.is_leaf) return false;

        return true;
    };

    // ── Flat Filtered and Sorted Topics (For Metric Sort Views) ───────────────
    const flatSortedTopics = useMemo(() => {
        if (isHierarchyView) return [];

        const filtered = topics.filter(matchesFilter);
        const option = SORT_OPTIONS.find((o) => o.value === sortOption) || SORT_OPTIONS[0];
        const { field, dir } = option;

        return [...filtered].sort((a, b) => {
            let valA;
            let valB;

            switch (field) {
                case SORT_FIELDS.FREQUENCY:
                    valA = a.paper_frequency_percentage ?? -1;
                    valB = b.paper_frequency_percentage ?? -1;
                    break;
                case SORT_FIELDS.WEAK_FIRST: {
                    const rank = {
                        [PERFORMANCE_LABELS.WEAK]: 4,
                        [PERFORMANCE_LABELS.DEVELOPING]: 3,
                        [PERFORMANCE_LABELS.NOT_ASSESSED]: 2,
                        [PERFORMANCE_LABELS.STRONG]: 1,
                    };
                    valA = (rank[a.performance_label] || 0) + (a.is_leaf ? 10 : 0);
                    valB = (rank[b.performance_label] || 0) + (b.is_leaf ? 10 : 0);
                    break;
                }
                case SORT_FIELDS.ACCURACY:
                    valA = a.accuracy_percentage ?? (dir === 'asc' ? 9999 : -1);
                    valB = b.accuracy_percentage ?? (dir === 'asc' ? 9999 : -1);
                    break;
                case SORT_FIELDS.ATTEMPTS:
                    valA = a.attempted_questions ?? 0;
                    valB = b.attempted_questions ?? 0;
                    break;
                case SORT_FIELDS.RECENCY:
                    valA = a.days_since_practice ?? (dir === 'desc' ? 9999 : -1);
                    valB = b.days_since_practice ?? (dir === 'desc' ? 9999 : -1);
                    break;
                case SORT_FIELDS.TITLE:
                default:
                    valA = (a.topic_title || '').toLowerCase();
                    valB = (b.topic_title || '').toLowerCase();
                    if (valA < valB) return dir === 'asc' ? -1 : 1;
                    if (valA > valB) return dir === 'asc' ? 1 : -1;
                    return 0;
            }

            if (valA < valB) return dir === 'asc' ? -1 : 1;
            if (valA > valB) return dir === 'asc' ? 1 : -1;
            return 0;
        });
    }, [isHierarchyView, topics, search, performanceFilter, leafFilter, sortOption]);

    // ── Build Ordered Rows for Hierarchy View ─────────────────────────────────
    const hierarchicalRowList = useMemo(() => {
        if (!isHierarchyView) return [];

        const rows = [];

        units.forEach((unit) => {
            const matchingChildren = unit.children.filter(matchesFilter);
            const unitItselfMatches = matchesFilter(unit);

            if (unitItselfMatches || matchingChildren.length > 0) {
                // Add parent unit row
                rows.push({
                    type: 'unit',
                    topic: unit,
                    key: `unit-${unit.topic_id}`,
                });

                // Add child topic rows
                matchingChildren.forEach((child) => {
                    rows.push({
                        type: 'child',
                        topic: child,
                        key: `child-${child.topic_id}`,
                    });
                });
            }
        });

        // Add standalone topics
        standaloneTopics.filter(matchesFilter).forEach((standalone) => {
            rows.push({
                type: 'standalone',
                topic: standalone,
                key: `standalone-${standalone.topic_id}`,
            });
        });

        return rows;
    }, [isHierarchyView, units, standaloneTopics, search, performanceFilter, leafFilter]);

    const totalVisibleCount = isHierarchyView
        ? hierarchicalRowList.length
        : flatSortedTopics.length;

    const handlePractiseClick = (topic) => {
        if (!topic.is_leaf) return;
        navigate(`${coursePath(courseId, COURSE_TAB.PRACTICE)}?topicId=${topic.topic_id}`);
    };

    const formatRecency = (days, timestamp) => {
        if (days == null && !timestamp) return 'Never';
        if (days === 0) return 'Today';
        if (days === 1) return 'Yesterday';
        if (days != null) return `${days}d ago`;
        return 'Practised';
    };

    const formatDate = (isoString) => {
        if (!isoString) return '—';
        try {
            return new Date(isoString).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
            });
        } catch {
            return '—';
        }
    };

    return (
        <div className="card border border-light-subtle shadow-sm rounded-4 bg-white insights-table-card">
            {/* ── Toolbar: Search, Filters, and Sort ──────────────────────────── */}
            <div className="p-3.5 border-bottom border-light-subtle bg-white">
                <div className="d-flex flex-wrap align-items-center gap-2.5">
                    {/* Search */}
                    <div className="flex-grow-1" style={{ minWidth: 220 }}>
                        <div className="input-group input-group-sm">
                            <span className="input-group-text bg-light border-end-0 text-muted">
                                <i className="bi bi-search" aria-hidden="true" />
                            </span>
                            <input
                                type="text"
                                className="form-control bg-light border-start-0 text-xs"
                                style={{ height: 38 }}
                                placeholder="Search syllabus topics..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            {search && (
                                <button
                                    type="button"
                                    className="btn btn-sm btn-light border border-start-0 text-muted px-2.5"
                                    onClick={() => setSearch('')}
                                    title="Clear search"
                                >
                                    <i className="bi bi-x fs-6" aria-hidden="true" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Filter: Leaf vs Parent */}
                    <div style={{ width: 150 }}>
                        <select
                            className="form-select form-select-sm bg-light text-xs"
                            style={{ height: 38 }}
                            value={leafFilter}
                            onChange={(e) => setLeafFilter(e.target.value)}
                            aria-label="Filter by topic type"
                        >
                            <option value="ALL">All Topic Types</option>
                            <option value="LEAF_ONLY">Leaf Topics Only</option>
                            <option value="PARENT_ONLY">Parent Units Only</option>
                        </select>
                    </div>

                    {/* Filter: Performance */}
                    <div style={{ width: 165 }}>
                        <select
                            className="form-select form-select-sm bg-light text-xs"
                            style={{ height: 38 }}
                            value={performanceFilter}
                            onChange={(e) => setPerformanceFilter(e.target.value)}
                            aria-label="Filter by performance"
                        >
                            <option value="ALL">All Performance</option>
                            <option value={PERFORMANCE_LABELS.WEAK}>Weak (&lt; 50%)</option>
                            <option value={PERFORMANCE_LABELS.DEVELOPING}>Developing (50-79%)</option>
                            <option value={PERFORMANCE_LABELS.STRONG}>Strong (&ge; 80%)</option>
                            <option value={PERFORMANCE_LABELS.NOT_ASSESSED}>Not Yet Assessed</option>
                        </select>
                    </div>

                    {/* Sort */}
                    <div style={{ width: 185 }}>
                        <select
                            className="form-select form-select-sm bg-light text-xs"
                            style={{ height: 38 }}
                            value={sortOption}
                            onChange={(e) => setSortOption(e.target.value)}
                            aria-label="Sort topics"
                        >
                            {SORT_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    Sort: {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Filter summary strip */}
                <div className="d-flex align-items-center justify-content-between gap-2 mt-3 pt-2.5 border-top border-light-subtle flex-wrap">
                    <span className="text-xs text-secondary">
                        Showing <strong className="text-dark fw-bold">{totalVisibleCount}</strong> of{' '}
                        <strong className="text-dark fw-bold">{topics.length}</strong> topics
                        {isHierarchyView ? ' (Curriculum Hierarchy)' : ''}
                    </span>
                    {(search || performanceFilter !== 'ALL' || leafFilter !== 'ALL' || sortOption !== 'tree') && (
                        <button
                            type="button"
                            className="btn btn-link btn-xs p-0 text-primary text-decoration-none fw-semibold d-inline-flex align-items-center gap-1"
                            onClick={() => {
                                setSearch('');
                                setPerformanceFilter('ALL');
                                setLeafFilter('ALL');
                                setSortOption('tree');
                            }}
                        >
                            <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />
                            <span>Reset filters &amp; view</span>
                        </button>
                    )}
                </div>
            </div>

            {/* ── Empty filter results ────────────────────────────────────────── */}
            {totalVisibleCount === 0 ? (
                <div className="text-center py-5 px-3">
                    <div
                        className="badge-soft-neutral rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                        style={{ width: 52, height: 52 }}
                    >
                        <i className="bi bi-funnel text-secondary fs-4" aria-hidden="true" />
                    </div>
                    <div className="fw-semibold text-dark text-sm mb-1">No matching topics</div>
                    <p className="text-muted text-xs mb-3" style={{ maxWidth: '24rem', margin: '0 auto' }}>
                        No syllabus topics match the selected search or filter criteria.
                    </p>
                    <Button
                        variant="white"
                        size="sm"
                        className="border text-xs px-3 py-1.5 shadow-2xs"
                        onClick={() => {
                            setSearch('');
                            setPerformanceFilter('ALL');
                            setLeafFilter('ALL');
                            setSortOption('tree');
                        }}
                    >
                        Clear Filters
                    </Button>
                </div>
            ) : (
                <>
                    {/* ── Unified CSS Grid Architecture (>= 992px) ─────────────── */}
                    <div className="d-none d-lg-block insights-grid-container" role="table" aria-label="Topic Insights Table">
                        {/* Header Row */}
                        <div className="insights-grid-row insights-grid-header" role="row">
                            <div className="grid-header-cell" role="columnheader">Topic</div>
                            <div className="grid-header-cell" role="columnheader">Exam Frequency</div>
                            <div className="grid-header-cell text-center" role="columnheader">Accuracy</div>
                            <div className="grid-header-cell text-center" role="columnheader">Performance</div>
                            <div className="grid-header-cell text-center" role="columnheader">Attempts</div>
                            <div className="grid-header-cell text-center" role="columnheader">Last Practised</div>
                            <div className="grid-header-cell text-center" role="columnheader">Recency</div>
                            <div className="grid-header-cell text-end" role="columnheader">Action</div>
                        </div>

                        {/* Body Rows */}
                        <div role="rowgroup">
                            {isHierarchyView
                                ? hierarchicalRowList.map((rowItem) => {
                                      const { type, topic, key } = rowItem;

                                      if (type === 'unit') {
                                          const childCount = topic.childCount || 0;
                                          const unitLabel = childCount === 1 ? '1 subtopic' : `${childCount} subtopics`;
                                          const hasUnitAttempts = topic.unitTotalAttempts > 0;

                                          return (
                                              <div key={key} className="insights-grid-row insights-grid-parent" role="row">
                                                  {/* 1. Topic */}
                                                  <div className="d-flex align-items-center gap-1.5 min-w-0" role="cell">
                                                      <i className="bi bi-folder2 text-primary fs-6 flex-shrink-0" aria-hidden="true" />
                                                      <span
                                                          className="fw-bold text-dark text-sm text-truncate"
                                                          title={topic.topic_title}
                                                      >
                                                          {topic.topic_title}
                                                      </span>
                                                      <span className="badge badge-soft-primary text-2xs rounded-pill ms-1 fw-normal flex-shrink-0">
                                                          Unit • {unitLabel}
                                                      </span>
                                                  </div>

                                                  {/* 2. Frequency */}
                                                  <div role="cell">
                                                      <span className="text-muted text-xs">—</span>
                                                  </div>

                                                  {/* 3. Accuracy */}
                                                  <div className="text-center" role="cell">
                                                      <span className="text-muted text-xs">—</span>
                                                  </div>

                                                  {/* 4. Performance */}
                                                  <div className="text-center" role="cell">
                                                      <span className="badge badge-soft-neutral text-2xs rounded-pill px-2 py-0.5 text-secondary text-nowrap">
                                                          <i className="bi bi-folder2 me-1" />Parent Unit
                                                      </span>
                                                  </div>

                                                  {/* 5. Attempts */}
                                                  <div className="text-center" role="cell">
                                                      {hasUnitAttempts ? (
                                                          <span className="text-xs fw-semibold text-dark" title={`${topic.unitTotalCorrect} correct across unit`}>
                                                              {topic.unitTotalAttempts}
                                                          </span>
                                                      ) : (
                                                          <span className="text-muted text-xs">0</span>
                                                      )}
                                                  </div>

                                                  {/* 6. Last Practised */}
                                                  <div className="text-center" role="cell">
                                                      <span className="text-muted text-xs">
                                                          {formatDate(topic.latestPracticeAt)}
                                                      </span>
                                                  </div>

                                                  {/* 7. Recency */}
                                                  <div className="text-center" role="cell">
                                                      <span className="text-muted text-xs">
                                                          {formatRecency(topic.minDaysSincePractice, topic.latestPracticeAt)}
                                                      </span>
                                                  </div>

                                                  {/* 8. Action */}
                                                  <div className="text-end" role="cell">
                                                      <span className="text-muted text-xs">—</span>
                                                  </div>
                                              </div>
                                          );
                                      }

                                      // Child or Standalone Leaf Topic Row
                                      const isChild = type === 'child';
                                      const hasAttempts = (topic.attempted_questions || 0) > 0;
                                      const frequencyPct = topic.paper_frequency_percentage ?? 0;

                                      return (
                                          <div
                                              key={key}
                                              className={`insights-grid-row ${isChild ? 'insights-grid-child' : 'insights-grid-standalone'}`}
                                              role="row"
                                          >
                                              {/* 1. Topic */}
                                              <div
                                                  className={`d-flex align-items-center gap-1.5 min-w-0 ${isChild ? 'ps-3' : ''}`}
                                                  role="cell"
                                              >
                                                  {isChild && (
                                                      <i className="bi bi-arrow-return-right text-muted text-xs flex-shrink-0" aria-hidden="true" />
                                                  )}
                                                  <i
                                                      className={`bi ${isChild ? 'bi-file-earmark-text text-secondary' : 'bi-file-earmark-text text-primary'} text-sm flex-shrink-0`}
                                                      aria-hidden="true"
                                                  />
                                                  <span
                                                      className="fw-medium text-dark text-sm text-truncate"
                                                      title={topic.topic_title}
                                                  >
                                                      {topic.topic_title}
                                                  </span>
                                              </div>

                                              {/* 2. Frequency */}
                                              <div role="cell">
                                                  {courseHasFrequencyData ? (
                                                      <div>
                                                          <div className="d-flex align-items-center gap-1.5 min-w-0">
                                                              <div
                                                                  className="progress flex-grow-1"
                                                                  style={{ height: 5, minWidth: 35 }}
                                                              >
                                                                  <div
                                                                      className="progress-bar bg-primary"
                                                                      style={{ width: `${Math.min(100, Math.max(0, frequencyPct))}%` }}
                                                                  />
                                                              </div>
                                                              <span className="fw-semibold text-xs text-dark flex-shrink-0">
                                                                  {frequencyPct}%
                                                              </span>
                                                          </div>
                                                          <div className="text-2xs text-muted mt-0.5">
                                                              {topic.papers_with_topic ?? 0}/{topic.total_ready_papers ?? 0} papers
                                                          </div>
                                                      </div>
                                                  ) : (
                                                      <span className="text-muted text-xs">—</span>
                                                  )}
                                              </div>

                                              {/* 3. Accuracy */}
                                              <div className="text-center" role="cell">
                                                  {topic.accuracy_percentage != null ? (
                                                      <span
                                                          className={`fw-bold text-xs ${
                                                              topic.accuracy_percentage >= 80
                                                                  ? 'text-success'
                                                                  : topic.accuracy_percentage >= 50
                                                                    ? 'text-warning'
                                                                    : 'text-danger'
                                                          }`}
                                                      >
                                                          {topic.accuracy_percentage}%
                                                      </span>
                                                  ) : (
                                                      <span className="text-muted text-xs">—</span>
                                                  )}
                                              </div>

                                              {/* 4. Performance */}
                                              <div className="text-center" role="cell">
                                                  <TopicPerformanceBadge label={topic.performance_label} />
                                              </div>

                                              {/* 5. Attempts */}
                                              <div className="text-center" role="cell">
                                                  {hasAttempts ? (
                                                      <div>
                                                          <span className="text-xs fw-semibold text-dark">
                                                              {topic.attempted_questions}
                                                          </span>
                                                          <span className="text-2xs text-success ms-1">
                                                              ({topic.correct_answers ?? 0})
                                                          </span>
                                                      </div>
                                                  ) : (
                                                      <span className="text-muted text-xs">0</span>
                                                  )}
                                              </div>

                                              {/* 6. Last Practised */}
                                              <div className="text-center" role="cell">
                                                  <span className="text-xs text-dark text-nowrap">
                                                      {formatDate(topic.last_practised_at)}
                                                  </span>
                                              </div>

                                              {/* 7. Recency */}
                                              <div className="text-center" role="cell">
                                                  <span
                                                      className={`text-xs text-nowrap ${
                                                          topic.days_since_practice === 0 ? 'text-primary fw-medium' : 'text-muted'
                                                      }`}
                                                  >
                                                      {formatRecency(topic.days_since_practice, topic.last_practised_at)}
                                                  </span>
                                              </div>

                                              {/* 8. Action */}
                                              <div className="text-end" role="cell">
                                                  <Button
                                                      variant="white"
                                                      size="sm"
                                                      className="btn-practise"
                                                      onClick={() => handlePractiseClick(topic)}
                                                      title={`Practise questions on ${topic.topic_title}`}
                                                  >
                                                      <i className="bi bi-lightning-charge-fill text-primary" aria-hidden="true" />
                                                      <span>Practise</span>
                                                  </Button>
                                              </div>
                                          </div>
                                      );
                                  })
                                : flatSortedTopics.map((topic) => {
                                      const isParent = !topic.is_leaf;
                                      const hasAttempts = (topic.attempted_questions || 0) > 0;
                                      const frequencyPct = topic.paper_frequency_percentage ?? 0;

                                      return (
                                          <div
                                              key={`flat-${topic.topic_id}`}
                                              className={`insights-grid-row ${isParent ? 'insights-grid-parent' : 'insights-grid-child'}`}
                                              role="row"
                                          >
                                              {/* 1. Topic */}
                                              <div className="d-flex align-items-center gap-1.5 min-w-0" role="cell">
                                                  <i
                                                      className={`bi ${isParent ? 'bi-folder2 text-primary' : 'bi-file-earmark-text text-secondary'} text-sm flex-shrink-0`}
                                                      aria-hidden="true"
                                                  />
                                                  <span
                                                      className={`text-sm text-truncate ${isParent ? 'fw-bold text-dark' : 'fw-medium text-dark'}`}
                                                      title={topic.topic_title}
                                                  >
                                                      {topic.topic_title}
                                                  </span>
                                                  {topic.parent_title && (
                                                      <span className="badge badge-soft-neutral text-2xs rounded-pill ms-1 text-muted fw-normal flex-shrink-0">
                                                          in {topic.parent_title}
                                                      </span>
                                                  )}
                                                  {isParent && (
                                                      <span className="badge badge-soft-primary text-2xs rounded-pill ms-1 fw-normal flex-shrink-0">
                                                          Unit
                                                      </span>
                                                  )}
                                              </div>

                                              {/* 2. Frequency */}
                                              <div role="cell">
                                                  {courseHasFrequencyData ? (
                                                      <div>
                                                          <div className="d-flex align-items-center gap-1.5 min-w-0">
                                                              <div
                                                                  className="progress flex-grow-1"
                                                                  style={{ height: 5, minWidth: 35 }}
                                                              >
                                                                  <div
                                                                      className="progress-bar bg-primary"
                                                                      style={{ width: `${Math.min(100, Math.max(0, frequencyPct))}%` }}
                                                                  />
                                                              </div>
                                                              <span className="fw-semibold text-xs text-dark flex-shrink-0">
                                                                  {frequencyPct}%
                                                              </span>
                                                          </div>
                                                          <div className="text-2xs text-muted mt-0.5">
                                                              {topic.papers_with_topic ?? 0}/{topic.total_ready_papers ?? 0} papers
                                                          </div>
                                                      </div>
                                                  ) : (
                                                      <span className="text-muted text-xs">—</span>
                                                  )}
                                              </div>

                                              {/* 3. Accuracy */}
                                              <div className="text-center" role="cell">
                                                  {topic.accuracy_percentage != null ? (
                                                      <span
                                                          className={`fw-bold text-xs ${
                                                              topic.accuracy_percentage >= 80
                                                                  ? 'text-success'
                                                                  : topic.accuracy_percentage >= 50
                                                                    ? 'text-warning'
                                                                    : 'text-danger'
                                                          }`}
                                                      >
                                                          {topic.accuracy_percentage}%
                                                      </span>
                                                  ) : (
                                                      <span className="text-muted text-xs">—</span>
                                                  )}
                                              </div>

                                              {/* 4. Performance */}
                                              <div className="text-center" role="cell">
                                                  {isParent ? (
                                                      <span className="badge badge-soft-neutral text-2xs rounded-pill px-2 py-0.5 text-secondary">
                                                          Parent Unit
                                                      </span>
                                                  ) : (
                                                      <TopicPerformanceBadge label={topic.performance_label} />
                                                  )}
                                              </div>

                                              {/* 5. Attempts */}
                                              <div className="text-center" role="cell">
                                                  {hasAttempts ? (
                                                      <div>
                                                          <span className="text-xs fw-semibold text-dark">
                                                              {topic.attempted_questions}
                                                          </span>
                                                          <span className="text-2xs text-success ms-1">
                                                              ({topic.correct_answers ?? 0})
                                                          </span>
                                                      </div>
                                                  ) : (
                                                      <span className="text-muted text-xs">0</span>
                                                  )}
                                              </div>

                                              {/* 6. Last Practised */}
                                              <div className="text-center" role="cell">
                                                  <span className="text-xs text-dark text-nowrap">
                                                      {formatDate(topic.last_practised_at)}
                                                  </span>
                                              </div>

                                              {/* 7. Recency */}
                                              <div className="text-center" role="cell">
                                                  <span
                                                      className={`text-xs text-nowrap ${
                                                          topic.days_since_practice === 0 ? 'text-primary fw-medium' : 'text-muted'
                                                      }`}
                                                  >
                                                      {formatRecency(topic.days_since_practice, topic.last_practised_at)}
                                                  </span>
                                              </div>

                                              {/* 8. Action */}
                                              <div className="text-end" role="cell">
                                                  {topic.is_leaf ? (
                                                      <Button
                                                          variant="white"
                                                          size="sm"
                                                          className="btn-practise"
                                                          onClick={() => handlePractiseClick(topic)}
                                                          title={`Practise questions on ${topic.topic_title}`}
                                                      >
                                                          <i className="bi bi-lightning-charge-fill text-primary" aria-hidden="true" />
                                                          <span>Practise</span>
                                                      </Button>
                                                  ) : (
                                                      <span className="text-muted text-xs">—</span>
                                                  )}
                                              </div>
                                          </div>
                                      );
                                  })}
                        </div>
                    </div>

                    {/* ── Mobile & Tablet Stacked Card Layout (< 992px) ────────── */}
                    <div className="d-block d-lg-none p-3.5">
                        <div className="d-flex flex-column gap-3">
                            {topics.filter(matchesFilter).map((topic) => (
                                <TopicInsightsMobileCard
                                    key={`card-${topic.topic_id}`}
                                    topic={topic}
                                    courseHasFrequencyData={courseHasFrequencyData}
                                    onPractiseClick={handlePractiseClick}
                                    formatRecency={formatRecency}
                                    formatDate={formatDate}
                                />
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
