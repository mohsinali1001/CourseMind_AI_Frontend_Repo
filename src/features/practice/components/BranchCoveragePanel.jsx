/**
 * BranchCoveragePanel - Stage F10B Depth-First Search (DFS) topic coverage tree.
 * Displays the DFS algorithm badge, traversal note, and topics indented by depth with question counts.
 */
export default function BranchCoveragePanel({
    algorithm = 'Depth-First Search',
    rootTopicTitle = '',
    topicCoverage = [],
}) {
    if (!topicCoverage || topicCoverage.length === 0) return null;

    return (
        <div className="card border border-light-subtle rounded-4 bg-white shadow-2xs p-3.5 p-md-4 mb-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2.5">
                <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className="badge branch-badge-soft rounded-pill px-2.5 py-1 text-2xs fw-bold d-inline-flex align-items-center gap-1.5">
                        <i className="bi bi-diagram-3-fill" aria-hidden="true" />
                        <span>{algorithm}</span>
                    </span>
                    {rootTopicTitle && (
                        <span className="text-xs fw-bold text-dark">
                            Branch: {rootTopicTitle}
                        </span>
                    )}
                </div>

                <span className="text-2xs text-secondary fw-medium">
                    {topicCoverage.length} {topicCoverage.length === 1 ? 'topic' : 'topics'} in branch
                </span>
            </div>

            <p className="text-2xs text-secondary mb-3">
                Questions are ordered using <strong>Depth-First Search (DFS)</strong> starting from the root topic and traversing each descendant subtopic.
            </p>

            <div className="branch-coverage-tree d-flex flex-column gap-1">
                {topicCoverage.map((item) => {
                    const depth = item.depth ?? 0;
                    const count = item.selected_questions ?? item.question_count ?? 0;

                    return (
                        <div
                            key={item.topic_id}
                            className="branch-coverage-row d-flex align-items-center justify-content-between gap-2"
                            style={{ paddingLeft: `${12 + depth * 18}px` }}
                        >
                            <div className="d-flex align-items-center gap-2 min-w-0">
                                {depth > 0 ? (
                                    <i
                                        className="bi bi-arrow-return-right text-muted flex-shrink-0"
                                        style={{ fontSize: '0.75rem' }}
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <i
                                        className="bi bi-circle-fill flex-shrink-0"
                                        style={{ fontSize: '0.5rem', color: '#712AE2' }}
                                        aria-hidden="true"
                                    />
                                )}
                                <span
                                    className={`text-xs text-truncate ${
                                        depth === 0 ? 'fw-bold text-dark' : 'fw-medium text-dark'
                                    }`}
                                >
                                    {item.topic_title || item.title}
                                </span>
                            </div>

                            <span
                                className={`badge rounded-pill text-3xs fw-semibold px-2 py-0.5 flex-shrink-0 ${
                                    count > 0
                                        ? 'branch-badge-soft'
                                        : 'bg-light text-muted border border-light-subtle'
                                }`}
                            >
                                {count} {count === 1 ? 'question' : 'questions'}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
