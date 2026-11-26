import TopicPerformanceBadge from './TopicPerformanceBadge';

/**
 * TopicInsightsMobileCard - Clean stacked card view for screens < 992px.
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
        <div className={`insights-mobile-card ${isParent ? 'is-parent' : ''}`}>
            {/* Top Row: Icon + 8px gap + Title + Performance Badge */}
            <div className="d-flex align-items-start justify-content-between gap-2.5">
                <div className="d-flex align-items-start min-w-0" style={{ gap: 8 }}>
                    <i
                        className={`bi ${
                            isParent ? 'bi-folder2-open text-primary' : 'bi-file-earmark-text text-secondary'
                        } flex-shrink-0`}
                        style={{ marginTop: 2 }}
                        aria-hidden="true"
                    />
                    <div className="min-w-0">
                        <div
                            className="fw-semibold"
                            style={{ fontSize: '14px', color: '#11152D', lineHeight: 1.35 }}
                        >
                            {topic.topic_title}
                        </div>
                        {topic.parent_title && (
                            <span className="text-2xs text-muted d-block mt-0.5">
                                in {topic.parent_title}
                            </span>
                        )}
                    </div>
                </div>

                {isParent ? (
                    <span className="badge badge-soft-neutral text-2xs rounded-pill flex-shrink-0 px-2 py-1">
                        Parent Unit
                    </span>
                ) : (
                    <TopicPerformanceBadge label={topic.performance_label} className="flex-shrink-0" />
                )}
            </div>

            {/* 2-Column Metrics Grid */}
            <div className="insights-mobile-metrics text-xs">
                <div>
                    <span className="text-muted d-block text-2xs text-uppercase fw-bold mb-1">
                        Exam Frequency
                    </span>
                    {courseHasFrequencyData ? (
                        <div>
                            <div className="insights-freq-row">
                                <div className="insights-freq-track" style={{ width: 64 }}>
                                    <div
                                        className="insights-freq-fill"
                                        style={{ width: `${Math.min(100, Math.max(0, frequencyPct))}%` }}
                                    />
                                </div>
                                <span className="insights-freq-pct" style={{ minWidth: 32 }}>
                                    {frequencyPct}%
                                </span>
                            </div>
                            <div className="insights-freq-papers">
                                {topic.papers_with_topic ?? 0}/{topic.total_ready_papers ?? 0} papers
                            </div>
                        </div>
                    ) : (
                        <span className="text-muted">—</span>
                    )}
                </div>

                <div>
                    <span className="text-muted d-block text-2xs text-uppercase fw-bold mb-1">
                        Accuracy
                    </span>
                    <span
                        className={`fw-bold ${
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

                <div>
                    <span className="text-muted d-block text-2xs text-uppercase fw-bold mb-1">
                        Attempts
                    </span>
                    <span className="text-dark fw-medium">
                        {isParent
                            ? `${topic.attempted_questions || 0} in unit`
                            : `${topic.attempted_questions || 0} (${topic.correct_answers || 0} correct)`}
                    </span>
                </div>

                <div>
                    <span className="text-muted d-block text-2xs text-uppercase fw-bold mb-1">
                        Recency
                    </span>
                    <span className="text-dark fw-medium">
                        {formatRecency(topic.days_since_practice, topic.last_practised_at)}
                        {topic.last_practised_at && (
                            <span className="text-2xs text-muted ms-1">
                                ({formatDate(topic.last_practised_at)})
                            </span>
                        )}
                    </span>
                </div>
            </div>

            {/* Bottom Action Bar (Leaf Topics) */}
            {topic.is_leaf && (
                <div className="mt-3 pt-2.5 border-top border-light-subtle">
                    <button
                        type="button"
                        className="btn-practise w-100"
                        style={{ minHeight: 38 }}
                        onClick={() => onPractiseClick(topic)}
                    >
                        <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
                        <span>Practise</span>
                    </button>
                </div>
            )}
        </div>
    );
}
