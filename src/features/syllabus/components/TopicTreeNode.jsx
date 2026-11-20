import { useMemo } from 'react';
import { getSiblings } from '../utils/buildTopicTree';

/**
 * A single node (and its subtree) in the topic tree.
 */
export default function TopicTreeNode({
    node,
    depth,
    selectedId,
    expanded,
    onToggleExpand,
    onSelect,
    flatTopics,
    onMoveUp,
    onMoveDown,
    isReorderPending,
    searchQuery,
}) {
    const hasChildren = node.children?.length > 0;
    const isExpanded = expanded.has(node.id);
    const isSelected = selectedId === node.id;

    // Sibling context for move-up/down
    const siblings = useMemo(
        () => getSiblings(node.parent_topic_id ?? null, flatTopics),
        [node.parent_topic_id, flatTopics]
    );
    const siblingIndex = siblings.findIndex((s) => s.id === node.id);
    const canMoveUp = siblingIndex > 0;
    const canMoveDown = siblingIndex < siblings.length - 1;

    // Highlight matching text
    const highlight = (text) => {
        if (!searchQuery) return text;
        const idx = text.toLowerCase().indexOf(searchQuery);
        if (idx === -1) return text;
        return (
            <>
                {text.slice(0, idx)}
                <mark className="p-0 bg-warning bg-opacity-25 rounded">{text.slice(idx, idx + searchQuery.length)}</mark>
                {text.slice(idx + searchQuery.length)}
            </>
        );
    };

    return (
        <li>
            <div
                className={`topic-tree-node d-flex align-items-center gap-1 px-2 py-1.5 rounded-3 mb-0.5
                    ${isSelected ? 'topic-tree-node--selected' : 'topic-tree-node--idle'}`}
                style={{ paddingLeft: `${0.5 + depth * 1.25}rem` }}
                onClick={() => onSelect(node.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelect(node.id);
                    }
                }}
            >
                {/* Expand/collapse toggle */}
                <button
                    type="button"
                    className="btn p-0 border-0 bg-transparent d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 20, height: 20 }}
                    onClick={(e) => {
                        e.stopPropagation();
                        if (hasChildren) onToggleExpand(node.id);
                    }}
                    aria-expanded={hasChildren ? isExpanded : undefined}
                    aria-label={isExpanded ? 'Collapse' : 'Expand'}
                    disabled={!hasChildren}
                    tabIndex={hasChildren ? 0 : -1}
                >
                    {hasChildren ? (
                        <i
                            className={`bi bi-chevron-${isExpanded ? 'down' : 'right'} text-muted`}
                            style={{ fontSize: '0.625rem' }}
                            aria-hidden="true"
                        />
                    ) : (
                        <span style={{ width: 8 }} />
                    )}
                </button>

                {/* Icon */}
                <i
                    className={`bi ${hasChildren ? 'bi-folder2' : 'bi-dot'} flex-shrink-0`}
                    style={{ fontSize: hasChildren ? '0.875rem' : '1.25rem', color: isSelected ? '#0058be' : '#8891a7' }}
                    aria-hidden="true"
                />

                {/* Title */}
                <span
                    className="flex-grow-1 text-truncate"
                    style={{ fontSize: '0.8125rem', fontWeight: isSelected ? 700 : 500, color: isSelected ? '#0058be' : '#11152d' }}
                    title={node.title}
                >
                    {highlight(node.title)}
                </span>

                {/* Reviewed badge */}
                <span
                    className={`badge flex-shrink-0 ${node.reviewed ? 'badge-soft-success' : 'badge-soft-warning'}`}
                    style={{ fontSize: '0.6rem', padding: '0.15rem 0.4rem' }}
                >
                    {node.reviewed ? '✓' : '…'}
                </span>

                {/* Child count */}
                {hasChildren && (
                    <span className="badge badge-soft-neutral flex-shrink-0" style={{ fontSize: '0.6rem', padding: '0.15rem 0.4rem' }}>
                        {node.children.length}
                    </span>
                )}

                {/* Reorder buttons */}
                <div className="d-flex gap-0 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                        type="button"
                        className="btn p-0 border-0 bg-transparent d-flex align-items-center justify-content-center"
                        style={{ width: 20, height: 20 }}
                        onClick={(e) => {
                            e.stopPropagation();
                            onMoveUp(node);
                        }}
                        disabled={!canMoveUp || isReorderPending}
                        aria-label="Move up"
                        title="Move up"
                    >
                        <i className="bi bi-chevron-up" style={{ fontSize: '0.625rem', color: canMoveUp ? '#626a80' : '#ccc' }} aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        className="btn p-0 border-0 bg-transparent d-flex align-items-center justify-content-center"
                        style={{ width: 20, height: 20 }}
                        onClick={(e) => {
                            e.stopPropagation();
                            onMoveDown(node);
                        }}
                        disabled={!canMoveDown || isReorderPending}
                        aria-label="Move down"
                        title="Move down"
                    >
                        <i className="bi bi-chevron-down" style={{ fontSize: '0.625rem', color: canMoveDown ? '#626a80' : '#ccc' }} aria-hidden="true" />
                    </button>
                </div>
            </div>

            {/* Children */}
            {hasChildren && isExpanded && (
                <ul className="list-unstyled mb-0">
                    {node.children.map((child) => (
                        <TopicTreeNode
                            key={child.id}
                            node={child}
                            depth={depth + 1}
                            selectedId={selectedId}
                            expanded={expanded}
                            onToggleExpand={onToggleExpand}
                            onSelect={onSelect}
                            flatTopics={flatTopics}
                            onMoveUp={onMoveUp}
                            onMoveDown={onMoveDown}
                            isReorderPending={isReorderPending}
                            searchQuery={searchQuery}
                        />
                    ))}
                </ul>
            )}
        </li>
    );
}
