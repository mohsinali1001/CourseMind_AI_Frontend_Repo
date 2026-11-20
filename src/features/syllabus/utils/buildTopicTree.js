/**
 * buildTopicTree — converts the flat topic array returned by the API into a
 * hierarchical tree structure suitable for rendering.
 *
 * Rules:
 * - Root topics have parent_topic_id === null (or undefined, or pointing to an
 *   id that doesn't exist in the list — orphans are promoted to root).
 * - Siblings are sorted by position (ascending), then by created_at, then by title
 *   as a deterministic fallback.
 * - Cyclic references are handled safely via a visited-id set.
 * - Original topic objects are never mutated.
 *
 * @param {Array} topics – flat array from the API
 * @returns {Array}       – tree nodes: { ...topic, children: [...] }
 */
export function buildTopicTree(topics = []) {
    const ids = new Set(topics.map((t) => t.id));
    const childMap = new Map(); // parentId → [topic, ...]

    for (const topic of topics) {
        const parentKey =
            topic.parent_topic_id && ids.has(topic.parent_topic_id)
                ? topic.parent_topic_id
                : null;
        if (!childMap.has(parentKey)) childMap.set(parentKey, []);
        childMap.get(parentKey).push(topic);
    }

    const compareSiblings = (a, b) => {
        const pa = a.position ?? 0;
        const pb = b.position ?? 0;
        if (pa !== pb) return pa - pb;
        // secondary: created_at
        const ca = a.created_at ?? '';
        const cb = b.created_at ?? '';
        if (ca !== cb) return ca < cb ? -1 : 1;
        // tertiary: title
        return (a.title ?? '').localeCompare(b.title ?? '');
    };

    const visited = new Set();

    const buildNodes = (parentKey) => {
        const children = (childMap.get(parentKey) ?? []).slice().sort(compareSiblings);
        return children
            .filter((t) => {
                if (visited.has(t.id)) return false; // cycle guard
                visited.add(t.id);
                return true;
            })
            .map((t) => ({
                ...t,
                children: buildNodes(t.id),
            }));
    };

    return buildNodes(null);
}

/**
 * Collects all descendant ids of a given topic id from a flat topics array.
 * Used to exclude invalid parents when editing a topic.
 *
 * @param {string} topicId
 * @param {Array}  topics – flat list
 * @returns {Set<string>}  – set of descendant ids (not including topicId itself)
 */
export function getDescendantIds(topicId, topics) {
    const childMap = new Map();
    for (const t of topics) {
        const key = t.parent_topic_id ?? null;
        if (!childMap.has(key)) childMap.set(key, []);
        childMap.get(key).push(t.id);
    }

    const result = new Set();
    const queue = [...(childMap.get(topicId) ?? [])];
    while (queue.length) {
        const id = queue.shift();
        if (result.has(id)) continue; // cycle guard
        result.add(id);
        queue.push(...(childMap.get(id) ?? []));
    }
    return result;
}

/**
 * Flattens a tree (array of nodes with .children) back into a flat array,
 * depth-first, in display order. Useful for counting.
 *
 * @param {Array} nodes
 * @returns {Array}
 */
export function flattenTree(nodes) {
    const result = [];
    const walk = (list) => {
        for (const node of list) {
            result.push(node);
            if (node.children?.length) walk(node.children);
        }
    };
    walk(nodes);
    return result;
}

/**
 * Returns the siblings array (topics sharing the same parent) for a given topic,
 * sorted by position ascending.
 *
 * @param {string|null} parentId
 * @param {Array}       topics – flat list
 * @returns {Array}
 */
export function getSiblings(parentId, topics) {
    return topics
        .filter((t) => (t.parent_topic_id ?? null) === parentId)
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
}
