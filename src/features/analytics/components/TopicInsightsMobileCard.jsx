import Button from '@/components/ui/Button';
import TopicPerformanceBadge from './TopicPerformanceBadge';

/**
 * Mobile Card View for a single topic (used on screens < 992px).
 */
export default function TopicInsightsMobileCard({
    topic,
    courseHasFrequencyData = false,
    onPractiseClick,
    formatRecency,
    formatDate,
}) {
    const isParent = !topic.is_leaf;
    const frequencyPct = topic.paper_frequency_percentage ?? 0;

    return (
        <div
            className={`card border rounded-4 p-3.5 ${
                isParent ? 'bg-light-subtle border-primary-subtle' : 'bg-white border-light-subtle shadow-2xs'
            }`}
        >
            {/* Header: Title, Unit badge, and Performance badge */}
            <div className="d-flex align-items-start justify-content-between gap-2.5 mb-2.5">
                <div className="min-w-0">
                    <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                        <i
                            className={`bi ${
                                isParent ? 'bi-folder2-open text-primary' : 'bi-file-earmark-text text-secondary'
                            } fs-6 flex-shrink-0`}
                            aria-hidden="true"
                        />
                        <span className="fw-bold text-dark text-sm">{topic.topic_title}</span>
                        {isParent && (
                            <span className="badge badge-soft-primary text-2xs rounded-pill">
                                Unit • {topic.childCount} {topic.childCount === 1 ? 'subtopic' : 'subtopics'}
                            </span>
                        )}
                        {topic.parent_title && (
                            <span className="badge badge-soft-neutral text-2xs rounded-pill text-muted">
                                in {topic.parent_title}
                            </span>
                        )}
                    </div>
                </div>
                {isParent ? (
                    <span className="badge badge-soft-neutral text-2xs rounded-pill flex-shrink-0">
                        Parent Unit
                    </span>
                ) : (
                    <TopicPerformanceBadge label={topic.performance_label} className="flex-shrink-0" />
                )}
            </div>

            {/* Metrics Grid */}
            <div className="row g-2 text-xs py-2.5 my-1 border-top border-bottom border-light-subtle bg-light-subtle rounded-3 px-1">
                <div className="col-6">
                    <span className="text-muted d-block text-2xs text-uppercase letter-spacing-wide">Exam Frequency</span>
                    {courseHasFrequencyData ? (
                        <div className="d-flex align-items-center gap-1.5 mt-0.5">
                            <span className="fw-bold text-dark">{frequencyPct}%</span>
                            <span className="text-2xs text-muted">({topic.papers_with_topic}/{topic.total_ready_papers})</span>
                        </div>
                    ) : (
                        <span className="text-muted text-xs">—</span>
                    )}
                </div>

                <div className="col-6">
                    <span className="text-muted d-block text-2xs text-uppercase letter-spacing-wide">Accuracy</span>
                    <span
                        className={`fw-bold text-xs d-inline-block mt-0.5 ${
                            topic.accuracy_percentage != null
                                ? topic.accuracy_percentage >= 80
                                    ? 'text-success'
                                    : topic.accuracy_percentage >= 50
                                      ? 'text-warning'
                                      : 'text-danger'
                                : 'text-muted'
                        }`}
                    >
                        {topic.accuracy_percentage != null ? `${topic.accuracy_percentage}%` : '—'}
                    </span>
                </div>

                <div className="col-6">
                    <span className="text-muted d-block text-2xs text-uppercase letter-spacing-wide">Attempts</span>
                    <span className="text-dark fw-medium mt-0.5 d-block">
                        {isParent
                            ? `${topic.attempted_questions || 0} in unit`
                            : `${topic.attempted_questions || 0} (${topic.correct_answers || 0} correct)`}
                    </span>
                </div>

                <div className="col-6">
                    <span className="text-muted d-block text-2xs text-uppercase letter-spacing-wide">Recency</span>
                    <span className="text-dark fw-medium mt-0.5 d-block">
                        {formatRecency(topic.days_since_practice, topic.last_practised_at)}
                        {topic.last_practised_at && (
                            <span className="text-2xs text-muted d-block">{formatDate(topic.last_practised_at)}</span>
                        )}
                    </span>
                </div>
            </div>

            {/* Footer Action */}
            {topic.is_leaf && (
                <div className="mt-3">
                    <Button
                        variant="white"
                        size="sm"
                        className="btn-practise w-100 py-2 border shadow-2xs d-inline-flex align-items-center justify-content-center gap-1.5 text-xs fw-semibold"
                        onClick={() => onPractiseClick(topic)}
                    >
                        <i className="bi bi-lightning-charge-fill text-primary" aria-hidden="true" />
                        <span>Practise This Topic</span>
                    </Button>
                </div>
            )}
        </div>
    );
}
