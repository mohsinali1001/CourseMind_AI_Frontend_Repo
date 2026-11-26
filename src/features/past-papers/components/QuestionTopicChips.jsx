/**
 * Compact topic chips for question table rows, cards, and review panels.
 */
export default function QuestionTopicChips({
    questionTopics = [],
    courseTopics = [],
    onManageTopics,
    maxVisible = 2,
}) {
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
                className="btn btn-ghost btn-sm text-xs py-1 px-2 text-muted d-inline-flex align-items-center gap-1.5 border border-dashed rounded-2"
                onClick={onManageTopics}
                title="Map syllabus topics"
            >
                <i className="bi bi-plus-lg text-primary" style={{ fontSize: '0.6875rem' }} aria-hidden="true" />
                <span>Map topic</span>
            </button>
        );
    }

    return (
        <div className="pp-topic-chips">
            {visibleTopics.map((t) => {
                const isAi = t.mapping_method === 'ai';
                return (
                    <span
                        key={t.topic_id}
                        className={`badge pp-topic-chip ${
                            isAi ? 'badge-soft-primary border border-primary-subtle' : 'badge-soft-primary'
                        }`}
                        title={`${t.title}${isAi ? ' (AI Suggested)' : ''}`}
                    >
                        <span className="text-truncate">{t.title}</span>
                        {isAi && (
                            <i
                                className="bi bi-stars text-primary flex-shrink-0"
                                style={{ fontSize: '0.625rem' }}
                                aria-hidden="true"
                            />
                        )}
                    </span>
                );
            })}

            {hiddenCount > 0 && (
                <button
                    type="button"
                    className="badge badge-soft-neutral border-0 text-muted cursor-pointer"
                    style={{ fontSize: '0.6875rem', padding: '0.2rem 0.45rem' }}
                    onClick={onManageTopics}
                    title="View all mapped topics"
                >
                    +{hiddenCount}
                </button>
            )}

            <button
                type="button"
                className="pp-topic-edit-btn"
                onClick={onManageTopics}
                title="Manage topic mappings"
                aria-label="Manage topics"
            >
                <i className="bi bi-pencil-square" style={{ fontSize: '0.75rem' }} aria-hidden="true" />
            </button>
        </div>
    );
}
