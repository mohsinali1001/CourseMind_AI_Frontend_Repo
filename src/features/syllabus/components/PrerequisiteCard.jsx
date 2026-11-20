/**
 * PrerequisiteCard — displays one topic in a prerequisites list.
 *
 * Props:
 *  topic      flat topic object (the related topic to display)
 *  edgeId     prerequisite edge ID (used for removal)
 *  onRemove   (edgeId) => void — omit / falsy for read-only
 *  isRemoving boolean
 *  readOnly   boolean — hides the remove button regardless
 *  allTopics  flat list (to show parent context)
 */
export default function PrerequisiteCard({
    topic,
    edgeId,
    onRemove,
    isRemoving = false,
    readOnly = false,
    allTopics = [],
}) {
    if (!topic) return null;

    const parentTopic = topic.parent_topic_id
        ? allTopics.find((t) => t.id === topic.parent_topic_id)
        : null;

    const canRemove = !readOnly && Boolean(onRemove);

    return (
        <div className="d-flex align-items-start gap-2 p-2 rounded-3 border bg-white mb-2">
            {/* Icon */}
            <div
                className="badge-soft-primary rounded-2 d-flex align-items-center justify-content-center flex-shrink-0 mt-0.5"
                style={{ width: 28, height: 28 }}
            >
                <i className="bi bi-bookmark text-primary" style={{ fontSize: '0.75rem' }} aria-hidden="true" />
            </div>

            {/* Content */}
            <div className="flex-grow-1 min-w-0">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span
                        className="fw-semibold text-dark text-truncate"
                        style={{ fontSize: '0.8125rem', maxWidth: '100%' }}
                        title={topic.title}
                    >
                        {topic.title}
                    </span>
                    <span
                        className={`badge flex-shrink-0 ${topic.reviewed ? 'badge-soft-success' : 'badge-soft-warning'}`}
                        style={{ fontSize: '0.6rem', padding: '0.15rem 0.4rem' }}
                    >
                        {topic.reviewed ? 'Reviewed' : 'Pending'}
                    </span>
                </div>

                {parentTopic && (
                    <div className="text-muted mt-0.5" style={{ fontSize: '0.7rem' }}>
                        <i className="bi bi-folder2 me-1" aria-hidden="true" />
                        {parentTopic.title}
                    </div>
                )}
            </div>

            {/* Remove button */}
            {canRemove && (
                <button
                    type="button"
                    className="btn p-0 border-0 bg-transparent d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 24, height: 24 }}
                    onClick={() => onRemove(edgeId)}
                    disabled={isRemoving}
                    aria-label={`Remove prerequisite: ${topic.title}`}
                    title="Remove prerequisite"
                >
                    {isRemoving ? (
                        <span
                            className="spinner-border spinner-border-sm text-danger"
                            style={{ width: 12, height: 12, borderWidth: 2 }}
                            aria-hidden="true"
                        />
                    ) : (
                        <i className="bi bi-x-lg text-danger" style={{ fontSize: '0.75rem' }} aria-hidden="true" />
                    )}
                </button>
            )}
        </div>
    );
}
