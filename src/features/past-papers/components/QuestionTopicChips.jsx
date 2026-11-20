/**
 * Compact topic chips for question table rows and cards.
 * Shows up to maxVisible topics and "+N more" badge if more exist.
 */
export default function QuestionTopicChips({
    questionTopics = [],
    courseTopics = [],
    onManageTopics,
    maxVisible = 2,
}) {
    // Resolve topic titles from course topics list
    const resolvedTopics = questionTopics.map((qt) => {
        const found = courseTopics.find((t) => t.id === qt.topic_id);
        return {
            topic_id: qt.topic_id,
            title: found?.title || 'Unknown Topic',
            mapping_method: qt.mapping_method,
        };
    });

    const visibleTopics = resolvedTopics.slice(0, maxVisible);
    const hiddenCount = resolvedTopics.length - maxVisible;

    if (resolvedTopics.length === 0) {
        return (
            <button
                type="button"
                className="btn btn-ghost btn-sm text-xs py-0.5 px-1.5 text-muted d-inline-flex align-items-center gap-1 border border-dashed rounded-2"
                onClick={onManageTopics}
                title="Map syllabus topics"
            >
                <i className="bi bi-plus-lg text-primary" style={{ fontSize: '0.625rem' }} />
                <span>Map topic</span>
            </button>
        );
    }

    return (
        <div className="d-flex flex-wrap align-items-center gap-1">
            {visibleTopics.map((t) => (
                <span
                    key={t.topic_id}
                    className="badge badge-soft-primary fw-medium text-truncate"
                    style={{ maxWidth: 160, fontSize: '0.6875rem', padding: '0.2rem 0.45rem' }}
                    title={t.title}
                >
                    {t.title}
                </span>
            ))}

            {hiddenCount > 0 && (
                <button
                    type="button"
                    className="badge badge-soft-neutral border-0 text-muted cursor-pointer"
                    style={{ fontSize: '0.6875rem', padding: '0.2rem 0.45rem' }}
                    onClick={onManageTopics}
                    title="View all mapped topics"
                >
                    +{hiddenCount} more
                </button>
            )}

            <button
                type="button"
                className="btn p-0 border-0 bg-transparent text-muted ms-0.5"
                onClick={onManageTopics}
                title="Manage topic mappings"
                aria-label="Manage topics"
            >
                <i className="bi bi-pencil-square" style={{ fontSize: '0.75rem' }} />
            </button>
        </div>
    );
}
