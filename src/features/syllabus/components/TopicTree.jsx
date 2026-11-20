import { useState, useMemo, useEffect } from 'react';
import TopicTreeNode from './TopicTreeNode';

/**
 * TopicTree — renders the hierarchical topic list.
 *
 * @param {object[]}   treeNodes      – pre-built tree (nodes with .children)
 * @param {string|null} selectedId     – currently selected topic id
 * @param {function}   onSelect        – (topicId) => void
 * @param {object[]}   flatTopics      – flat list (for reordering logic)
 * @param {function}   onMoveUp        – (topic) => void
 * @param {function}   onMoveDown      – (topic) => void
 * @param {boolean}    isReorderPending
 */
export default function TopicTree({
    treeNodes = [],
    selectedId = null,
    onSelect,
    flatTopics = [],
    onMoveUp,
    onMoveDown,
    isReorderPending = false,
}) {
    const [search, setSearch] = useState('');
    const [expanded, setExpanded] = useState(new Set());
    const [hasInitializedExpand, setHasInitializedExpand] = useState(false);

    // ── Expand / Collapse all ──────────────────────────────────────────────────
    const allIds = useMemo(() => {
        const ids = new Set();
        const walk = (nodes) => nodes.forEach((n) => { ids.add(n.id); walk(n.children ?? []); });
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

    // ── Search filtering ──────────────────────────────────────────────────────
    const q = search.trim().toLowerCase();

    const matchesSearch = (node) => {
        if (!q) return true;
        if (node.title.toLowerCase().includes(q)) return true;
        return (node.children ?? []).some(matchesSearch);
    };

    const filteredNodes = q ? treeNodes.filter(matchesSearch) : treeNodes;

    const topicCount = flatTopics.length;

    return (
        <div className="topic-tree-panel card border-0 shadow-sm rounded-4 h-100 d-flex flex-column">
            {/* Header */}
            <div className="p-3 border-bottom">
                <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                    <span className="fw-bold text-dark text-sm">
                        Curriculum Hierarchy
                        {topicCount > 0 && (
                            <span className="ms-2 badge badge-soft-neutral fw-normal">{topicCount}</span>
                        )}
                    </span>
                    <div className="d-flex gap-1">
                        <button
                            type="button"
                            className="btn btn-ghost btn-sm py-1 px-2 text-xs"
                            onClick={handleExpandAll}
                            title="Expand all"
                            aria-label="Expand all topics"
                        >
                            <i className="bi bi-arrows-expand me-1" aria-hidden="true" />
                            All
                        </button>
                        <button
                            type="button"
                            className="btn btn-ghost btn-sm py-1 px-2 text-xs"
                            onClick={handleCollapseAll}
                            title="Collapse all"
                            aria-label="Collapse all topics"
                        >
                            <i className="bi bi-arrows-collapse me-1" aria-hidden="true" />
                            Collapse
                        </button>
                    </div>
                </div>

                {/* Search */}
                <div className="position-relative">
                    <i
                        className="bi bi-search position-absolute top-50 start-0 translate-middle-y ps-3 text-muted"
                        aria-hidden="true"
                        style={{ zIndex: 4, fontSize: '0.8125rem' }}
                    />
                    <input
                        type="search"
                        className="form-control form-control-sm ps-5"
                        placeholder="Search topics…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Search topics"
                    />
                </div>
            </div>

            {/* Tree body */}
            <div className="flex-grow-1 overflow-y-auto p-2" style={{ minHeight: 0 }}>
                {filteredNodes.length === 0 ? (
                    <div className="text-center text-secondary text-sm py-4">
                        {q ? 'No topics match your search.' : 'No topics yet.'}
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
