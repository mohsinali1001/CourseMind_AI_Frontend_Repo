import { useMemo } from 'react';
import { getSiblings } from '../utils/buildTopicTree';
import ExtractionBadge from '@/components/shared/ExtractionBadge';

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
                className={`topic-tree-node d-flex align-items-center ${
                    isSelected ? 'topic-tree-node--selected' : 'topic-tree-node--idle'
                }`}
                style={{ paddingLeft: `${0.75 + depth * 1.1}rem` }}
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
                    className="flex-grow-1 min-w-0 text-truncate"
                    style={{ fontSize: '0.8125rem', fontWeight: isSelected ? 700 : 500, color: isSelected ? '#0058be' : '#11152d' }}
                    title={node.title}
                >
                    {highlight(node.title)}
                </span>

                {/* Page indicator (if present) */}
                {node.source_page_start != null && (
                    <span className="text-secondary text-2xs flex-shrink-0">
                        p. {node.source_page_start}
                    </span>
                )}

                {/* Origin badge (AI vs Manual) */}
                <ExtractionBadge origin={node.origin} size="sm" className="flex-shrink-0" />

                {/* Review status badge */}
                {node.reviewed ? (
                    <span
                        className="badge badge-soft-success text-2xs d-inline-flex align-items-center gap-1 flex-shrink-0"
                        style={{ padding: '0.18rem 0.45rem' }}
                        title="Topic verified"
                    >
                        <i className="bi bi-check" aria-hidden="true" />
                        <span>Verified</span>
                    </span>
                ) : (
                    <span
                        className="badge badge-soft-warning text-2xs fw-semibold flex-shrink-0"
                        style={{ padding: '0.18rem 0.45rem' }}
                        title="Topic needs review"
                    >
                        Needs Review
                    </span>
                )}

                {/* Child count */}
                {hasChildren && (
                    <span className="badge badge-soft-neutral flex-shrink-0" style={{ fontSize: '0.625rem', padding: '0.15rem 0.4rem' }}>
                        {node.children.length}
                    </span>
                )}

                {/* Reorder buttons */}
                <div className="d-flex align-items-center gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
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
