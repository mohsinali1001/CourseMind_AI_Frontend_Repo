/**
 * Flattens topics into display order (parent, then its children), with a depth.
 * Orphans (parent missing from the list) are shown as roots, and a visited set
 * makes it safe even if the data ever contained a cycle.
 *
 * @param {Array<{id: string, title: string, parent_topic_id?: string|null, position?: number}>} topics
 * @returns {Array<{ id: string, title: string, depth: number, topic: object }>}
 */
export function buildTopicOptions(topics = []) {
    const ids = new Set(topics.map((topic) => topic.id));
    const children = new Map();

    for (const topic of topics) {
        const parentKey = topic.parent_topic_id && ids.has(topic.parent_topic_id)
            ? topic.parent_topic_id
            : null;
        if (!children.has(parentKey)) children.set(parentKey, []);
        children.get(parentKey).push(topic);
    }

    const byOrder = (a, b) =>
        (a.position ?? 0) - (b.position ?? 0) || a.title.localeCompare(b.title);

    const result = [];
    const visited = new Set();

    const visit = (parentKey, depth) => {
        const list = (children.get(parentKey) ?? []).slice().sort(byOrder);
        for (const topic of list) {
            if (visited.has(topic.id)) continue;
            visited.add(topic.id);
            result.push({ id: topic.id, title: topic.title, depth, topic });
            visit(topic.id, depth + 1);
        }
    };

    visit(null, 0);
    return result;
}
