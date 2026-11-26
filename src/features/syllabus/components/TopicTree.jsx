import { useState, useMemo, useEffect } from 'react';
import TopicTreeNode from './TopicTreeNode';

/**
 * TopicTree — renders the hierarchical topic list.
 *
 * @param {object[]}   treeNodes        – pre-built tree (nodes with .children)
 * @param {string|null} selectedId       – currently selected topic id
 * @param {function}   onSelect          – (topicId) => void
 * @param {object[]}   flatTopics        – flat list (for reordering logic)
 * @param {function}   onMoveUp          – (topic) => void
 * @param {function}   onMoveDown        – (topic) => void
 * @param {boolean}    isReorderPending
 * @param {boolean}    filterNeedsReview – only show nodes needing review
 */
export default function TopicTree({
    treeNodes = [],
    selectedId = null,
    onSelect,
    flatTopics = [],
    onMoveUp,
    onMoveDown,
    isReorderPending = false,
    filterNeedsReview = false,
}) {
    const [search, setSearch] = useState('');
    const [expanded, setExpanded] = useState(new Set());
    const [hasInitializedExpand, setHasInitializedExpand] = useState(false);

    // ── Expand / Collapse all ──────────────────────────────────────────────────
    const allIds = useMemo(() => {
        const ids = new Set();
        const walk = (nodes) =>
            nodes.forEach((n) => {
                ids.add(n.id);
                walk(n.children ?? []);
            });
        walk(treeNodes);
        return ids;
    }, [treeNodes]);

    // Expand all on initial tree load
    useEffect(() => {
        if (!hasInitializedExpand && treeNodes.length > 0) {
            setExpanded(new Set(allIds));
            setHasInitializedExpand(true);
        }
    }, [treeNodes, allIds, hasInitializedExpand]);

    // Ensure parents of selected topic are expanded
    useEffect(() => {
        if (selectedId && flatTopics.length > 0) {
            setExpanded((prev) => {
                let changed = false;
                const next = new Set(prev);
                let cur = flatTopics.find((t) => t.id === selectedId);
                while (cur?.parent_topic_id) {
                    if (!next.has(cur.parent_topic_id)) {
                        next.add(cur.parent_topic_id);
                        changed = true;
                    }
                    cur = flatTopics.find((t) => t.id === cur.parent_topic_id);
                }
                return changed ? next : prev;
            });
        }
    }, [selectedId, flatTopics]);

    const handleExpandAll = () => setExpanded(new Set(allIds));
    const handleCollapseAll = () => setExpanded(new Set());
    const toggleExpand = (id) =>
        setExpanded((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });

    // ── Filtering (Search & Review Status) ────────────────────────────────────
    const q = search.trim().toLowerCase();

    const filteredNodes = useMemo(() => {
        if (!q && !filterNeedsReview) return treeNodes;

        // Recursive filter function that preserves parent paths if children match
        const filterNode = (node) => {
            const hasChildren = node.children && node.children.length > 0;
            const filteredChildren = hasChildren
                ? node.children.map(filterNode).filter(Boolean)
                : [];

            // Check search match
            const matchesQuery = !q || node.title.toLowerCase().includes(q);

            // Check review status filter
            const matchesReview = !filterNeedsReview || !node.reviewed;

            // Keep node if it matches both conditions, OR if any child matched
            if ((matchesQuery && matchesReview) || filteredChildren.length > 0) {
                return {
                    ...node,
                    children: filteredChildren,
                };
            }
            return null;
        };

        return treeNodes.map(filterNode).filter(Boolean);
    }, [treeNodes, q, filterNeedsReview]);

    const unitCount = treeNodes.length;
    const nodeCount = flatTopics.length;

    return (
        <div className="topic-tree-panel">
            {/* Header */}
            <div className="topic-tree-panel__header">
                <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
                    <div className="d-flex align-items-center gap-2 min-w-0">
                        <span className="fw-bold text-dark text-sm">Curriculum Hierarchy</span>
                        <span className="badge rounded-pill topic-tree-panel__count">
                            {unitCount}u • {nodeCount}n
                        </span>
                        {filterNeedsReview && (
                            <span className="badge badge-soft-warning text-2xs px-2 py-0.5">
                                Needs Review
                            </span>
                        )}
                    </div>
                    <div className="d-flex align-items-center gap-1.5 flex-shrink-0">
                        <button
                            type="button"
                            className="topic-tree-panel__ghost-btn"
                            onClick={handleExpandAll}
                            title="Expand all"
                            aria-label="Expand all topics"
                        >
                            <i className="bi bi-arrows-expand" aria-hidden="true" />
                            <span>Expand All</span>
                        </button>
                        <button
                            type="button"
                            className="topic-tree-panel__ghost-btn"
                            onClick={handleCollapseAll}
                            title="Collapse all"
                            aria-label="Collapse all topics"
                        >
                            <i className="bi bi-arrows-collapse" aria-hidden="true" />
                            <span>Collapse All</span>
                        </button>
                    </div>
                </div>

                {/* Search */}
                <div className="position-relative mt-2.5">
                    <i
                        className="bi bi-search position-absolute top-50 start-0 translate-middle-y text-muted"
                        aria-hidden="true"
                        style={{ left: 12, zIndex: 4, fontSize: '0.8125rem' }}
                    />
                    <input
                        type="search"
                        className="form-control form-control-sm topic-tree-panel__search"
                        placeholder="Filter topics…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Filter topics"
                    />
                </div>
            </div>

            {/* Tree body */}
            <div className="topic-tree-panel__body">
                {filteredNodes.length === 0 ? (
                    <div className="text-center text-secondary text-sm py-4">
                        {filterNeedsReview
                            ? 'All topics in this view have been verified!'
                            : q
                              ? 'No topics match your search.'
                              : 'No topics yet.'}
                    </div>
                ) : (
                    <ul className="list-unstyled mb-0">
                        {filteredNodes.map((node) => (
                            <TopicTreeNode
                                key={node.id}
                                node={node}
                                depth={0}
                                selectedId={selectedId}
                                expanded={expanded}
                                onToggleExpand={toggleExpand}
                                onSelect={onSelect}
                                flatTopics={flatTopics}
                                onMoveUp={onMoveUp}
                                onMoveDown={onMoveDown}
                                isReorderPending={isReorderPending}
                                searchQuery={q}
                            />
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
