import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorState from '@/components/shared/ErrorState';
import { COURSE_TAB, coursePath } from '@/constants/routes';
import { formatPercent } from '@/utils/formatPercent';
import { getAiErrorMessage } from '@/utils/aiErrors';

const SORT_OPTIONS = [
    { value: 'default', label: 'Default Order' },
    { value: 'weakest', label: 'Weakest First' },
    { value: 'strongest', label: 'Strongest First' },
    { value: 'most_practised', label: 'Most Practised' },
];

function getMasteryMeta(masteryStatus, accuracy) {
    const status = (masteryStatus || '').toLowerCase();
    const accText = formatPercent(accuracy);

    if (status === 'strong') {
        return {
            key: 'strong',
            label: accText ? `${accText} Strong` : 'Strong',
            barClass: 'is-strong',
            badgeClass: 'is-strong',
            actionLabel: 'Practice',
            actionClass: 'is-default',
            rank: 3,
        };
    }
    if (status === 'developing') {
        return {
            key: 'developing',
            label: accText ? `${accText} Developing` : 'Developing',
            barClass: 'is-developing',
            badgeClass: 'is-developing',
            actionLabel: 'Practice',
            actionClass: 'is-default',
            rank: 2,
        };
    }
    if (status === 'weak') {
        return {
            key: 'weak',
            label: accText ? `${accText} Weak` : 'Weak',
            barClass: 'is-weak',
            badgeClass: 'is-weak',
            actionLabel: 'Drill Weak Area',
            actionClass: 'is-weak',
            rank: 1,
        };
    }
    return {
        key: 'pending',
        label: 'Not Yet Assessed',
        barClass: 'is-pending',
        badgeClass: 'is-pending',
        actionLabel: 'Initialize Drill',
        actionClass: 'is-default',
        rank: 0,
    };
}

/**
 * CourseTopicProgressTable - Per-topic mastery, practice accuracy, and study plan
 * progress table (desktop >= 992px) + stacked mobile cards (< 992px).
 */
export function CourseTopicProgressTable({
    courseId,
    topics = [],
    isLoading = false,
    isError = false,
    error = null,
    onRetry,
}) {
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('default');

    const parentTitleMap = useMemo(() => {
        const map = new Map();
        topics.forEach((t) => {
            const id = t.topic_id || t.id;
            if (id) map.set(id, t.topic_title || t.title || '');
        });
        return map;
    }, [topics]);

    const filteredTopics = useMemo(() => {
        const q = search.trim().toLowerCase();
        const base = q
            ? topics.filter((t) =>
                  (t.topic_title || t.title || '').toLowerCase().includes(q)
              )
            : [...topics];

        if (sortBy === 'weakest') {
            return [...base].sort((a, b) => {
                const aAssessed = Number(a.attempts || 0) > 0 && a.accuracy_percentage != null;
                const bAssessed = Number(b.attempts || 0) > 0 && b.accuracy_percentage != null;
                if (aAssessed && !bAssessed) return -1;
                if (!aAssessed && bAssessed) return 1;
                if (aAssessed && bAssessed) {
                    return Number(a.accuracy_percentage) - Number(b.accuracy_percentage);
                }
                return 0;
            });
        }

        if (sortBy === 'strongest') {
            return [...base].sort((a, b) => {
                const aAssessed = Number(a.attempts || 0) > 0 && a.accuracy_percentage != null;
                const bAssessed = Number(b.attempts || 0) > 0 && b.accuracy_percentage != null;
                if (aAssessed && !bAssessed) return -1;
                if (!aAssessed && bAssessed) return 1;
                if (aAssessed && bAssessed) {
                    return Number(b.accuracy_percentage) - Number(a.accuracy_percentage);
                }
                return 0;
            });
        }

        if (sortBy === 'most_practised') {
            return [...base].sort(
                (a, b) => Number(b.attempts || 0) - Number(a.attempts || 0)
            );
        }

        return base;
    }, [topics, search, sortBy]);

    if (!isLoading && !isError && topics.length === 0) {
        return null;
    }

    return (
        <section className="course-topic-table-card" aria-labelledby="curriculum-progress-heading">
            {/* Header & Controls */}
            <div className="course-topic-table-card__header">
                <div className="min-w-0">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <h2 id="curriculum-progress-heading" className="h6 fw-bold text-dark mb-0">
                            Curriculum Topic Progress &amp; Mastery
                        </h2>
                        <span className="badge rounded-pill course-dash-neutral-pill">
                            {topics.length} {topics.length === 1 ? 'topic' : 'topics'}
                        </span>
                    </div>
                    <p className="text-secondary text-xs mb-0">
                        Per-topic mastery levels, practice accuracy, and study plan task completion.
                    </p>
                </div>

                <div className="course-topic-table-card__controls">
                    <div className="position-relative">
                        <i
                            className="bi bi-search position-absolute top-50 translate-middle-y text-muted"
                            style={{ left: 11, fontSize: '0.8rem' }}
                            aria-hidden="true"
                        />
                        <input
                            type="search"
                            className="form-control form-control-sm course-topic-table-card__search"
                            placeholder="Filter topics by name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            aria-label="Filter syllabus topics"
                        />
                    </div>

                    <select
                        className="form-select form-select-sm course-topic-table-card__sort"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        aria-label="Sort topics"
                    >
                        {SORT_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {isLoading ? (
                <div className="p-4" aria-busy="true" aria-label="Loading topic progress">
                    {[1, 2, 3, 4].map((idx) => (
                        <div key={idx} className="d-flex align-items-center justify-content-between gap-3 py-2.5 border-bottom border-light-subtle">
                            <div className="cm-skeleton rounded-2" style={{ width: '35%', height: 16 }} />
                            <div className="cm-skeleton rounded-pill" style={{ width: '22%', height: 14 }} />
                            <div className="cm-skeleton rounded-2" style={{ width: '15%', height: 14 }} />
                        </div>
                    ))}
                </div>
            ) : isError ? (
                <div className="p-4">
                    <ErrorState
                        title="Could not load curriculum topic progress"
                        message={getAiErrorMessage(error)}
                        onRetry={onRetry}
                    />
                </div>
            ) : filteredTopics.length === 0 ? (
                <div className="p-4 text-center">
                    <p className="text-sm text-secondary mb-2">
                        No topics match &ldquo;{search.trim()}&rdquo;.
                    </p>
                    <button
                        type="button"
                        className="btn btn-sm course-dash-icon-btn"
                        onClick={() => setSearch('')}
                    >
                        Clear Filter
                    </button>
                </div>
            ) : (
                <>
                    {/* Desktop Table (>= 992px) */}
                    <div className="d-none d-lg-block">
                        <table className="course-topic-table">
                            <thead>
                                <tr>
                                    <th scope="col">Topic / Unit</th>
                                    <th scope="col">Mastery Level</th>
                                    <th scope="col">Practice Accuracy</th>
                                    <th scope="col">Study Plan Tasks</th>
                                    <th scope="col" className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTopics.map((topic) => {
                                    const id = topic.topic_id || topic.id;
                                    const title = topic.topic_title || topic.title || 'Syllabus Topic';
                                    const parentTitle = topic.parent_topic_id
                                        ? parentTitleMap.get(topic.parent_topic_id)
                                        : null;
                                    const attempts = Number(topic.attempts || 0);
                                    const correct = Number(topic.correct_answers || 0);
                                    const accuracy = topic.accuracy_percentage;
                                    const barWidth =
                                        attempts > 0 && accuracy != null
                                            ? Math.min(100, Math.max(0, Number(accuracy)))
                                            : 0;
                                    const meta = getMasteryMeta(topic.mastery_status, accuracy);

                                    const totalTasks = Number(topic.total_tasks || 0);
                                    const completedTasks = Number(topic.completed_tasks || 0);

                                    return (
                                        <tr key={id}>
                                            <td>
                                                <div className="course-topic-table__title">{title}</div>
                                                {parentTitle && (
                                                    <div className="course-topic-table__sub">
                                                        Unit: {parentTitle}
                                                    </div>
                                                )}
                                            </td>
                                            <td>
                                                <div className="course-topic-mastery-cell">
                                                    <div className="course-topic-mastery-bar" aria-hidden="true">
                                                        <div
                                                            className={`course-topic-mastery-bar__fill ${meta.barClass}`}
                                                            style={{ width: `${barWidth}%` }}
                                                        />
                                                    </div>
                                                    <span className={`course-topic-mastery-badge ${meta.badgeClass}`}>
                                                        {meta.label}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>
                                                {attempts > 0 ? (
                                                    <>
                                                        <div className="course-topic-table__acc">
                                                            {correct} / {attempts} Qs
                                                        </div>
                                                        <div className="course-topic-table__sub">
                                                            {formatPercent(accuracy, { fallback: '0%' })} accuracy
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div className="course-topic-table__sub">— • 0 attempts</div>
                                                )}
                                            </td>
                                            <td>
                                                {totalTasks > 0 ? (
                                                    <span className="d-inline-flex align-items-center gap-1.5 text-xs fw-semibold text-dark">
                                                        <i
                                                            className={`bi ${
                                                                completedTasks >= totalTasks
                                                                    ? 'bi-check-circle-fill text-primary'
                                                                    : 'bi-clock text-secondary'
                                                            }`}
                                                            aria-hidden="true"
                                                        />
                                                        <span>
                                                            {completedTasks} / {totalTasks} done
                                                        </span>
                                                    </span>
                                                ) : (
                                                    <span className="text-xs text-muted">
                                                        No tasks scheduled
                                                    </span>
                                                )}
                                            </td>
                                            <td className="text-end text-nowrap">
                                                <Link
                                                    to={`${coursePath(courseId, COURSE_TAB.SYLLABUS)}?topic=${id}`}
                                                    className="course-topic-syllabus-link"
                                                >
                                                    <span>Syllabus</span>
                                                    <i className="bi bi-arrow-right" aria-hidden="true" />
                                                </Link>
                                                <Link
                                                    to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?mode=generated&topic=${id}`}
                                                    className={`course-topic-practice-btn ${meta.actionClass}`}
                                                >
                                                    {meta.actionLabel}
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile & Tablet Card Stack (< 992px) */}
                    <div className="d-lg-none course-topic-mobile-list">
                        {filteredTopics.map((topic) => {
                            const id = topic.topic_id || topic.id;
                            const title = topic.topic_title || topic.title || 'Syllabus Topic';
                            const parentTitle = topic.parent_topic_id
                                ? parentTitleMap.get(topic.parent_topic_id)
                                : null;
                            const attempts = Number(topic.attempts || 0);
                            const correct = Number(topic.correct_answers || 0);
                            const accuracy = topic.accuracy_percentage;
                            const barWidth =
                                attempts > 0 && accuracy != null
                                    ? Math.min(100, Math.max(0, Number(accuracy)))
                                    : 0;
                            const meta = getMasteryMeta(topic.mastery_status, accuracy);

                            const totalTasks = Number(topic.total_tasks || 0);
                            const completedTasks = Number(topic.completed_tasks || 0);

                            return (
                                <div key={id} className="course-topic-mobile-card">
                                    <div className="mb-2">
                                        <div className="course-topic-table__title">{title}</div>
                                        {parentTitle && (
                                            <div className="course-topic-table__sub">
                                                Unit: {parentTitle}
                                            </div>
                                        )}
                                    </div>

                                    <div className="course-topic-mastery-cell mb-3">
                                        <div className="course-topic-mastery-bar" aria-hidden="true">
                                            <div
                                                className={`course-topic-mastery-bar__fill ${meta.barClass}`}
                                                style={{ width: `${barWidth}%` }}
                                            />
                                        </div>
                                        <span className={`course-topic-mastery-badge ${meta.badgeClass}`}>
                                            {meta.label}
                                        </span>
                                    </div>

                                    <div className="course-topic-mobile-grid mb-3">
                                        <div>
                                            <div className="text-2xs text-secondary fw-semibold">Accuracy</div>
                                            <div className="text-xs fw-bold text-dark">
                                                {attempts > 0
                                                    ? `${correct}/${attempts} (${formatPercent(accuracy, { fallback: '0%' })})`
                                                    : '— • 0 attempts'}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-2xs text-secondary fw-semibold">Study Tasks</div>
                                            <div className="text-xs fw-bold text-dark">
                                                {totalTasks > 0
                                                    ? `${completedTasks} / ${totalTasks} done`
                                                    : 'No tasks scheduled'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="d-flex align-items-center justify-content-between gap-2">
                                        <Link
                                            to={`${coursePath(courseId, COURSE_TAB.SYLLABUS)}?topic=${id}`}
                                            className="btn btn-sm course-dash-icon-btn course-topic-mobile-btn d-inline-flex align-items-center justify-content-center gap-1.5"
                                        >
                                            <span>Syllabus</span>
                                            <i className="bi bi-arrow-right" aria-hidden="true" />
                                        </Link>
                                        <Link
                                            to={`${coursePath(courseId, COURSE_TAB.PRACTICE)}?mode=generated&topic=${id}`}
                                            className={`btn btn-sm course-topic-practice-btn course-topic-mobile-btn d-inline-flex align-items-center justify-content-center ${meta.actionClass}`}
                                        >
                                            {meta.actionLabel}
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Footer */}
                    <div className="course-topic-table-card__footer">
                        <span className="text-xs text-secondary">
                            Showing {filteredTopics.length} of {topics.length} syllabus{' '}
                            {topics.length === 1 ? 'topic' : 'topics'}
                        </span>
                        <Link
                            to={coursePath(courseId, COURSE_TAB.SYLLABUS)}
                            className="course-dash-link d-inline-flex align-items-center gap-1.5"
                        >
                            <span>View All Topics in Syllabus</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                    </div>
                </>
            )}
        </section>
    );
}

export default CourseTopicProgressTable;
