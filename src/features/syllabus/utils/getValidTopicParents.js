import { getDescendantIds } from './buildTopicTree';

/**
 * Returns the topics array filtered to only valid parent choices for a given
 * topic during editing.
 *
 * Excluded:
 *  - The topic being edited (cannot be its own parent).
 *  - All descendants of the topic (would create a cycle).
 *
 * When creating a new topic, pass editingId = null; nothing is excluded.
 *
 * @param {Array}       topics    – flat list from the API
 * @param {string|null} editingId – the id of the topic being edited, or null
 * @returns {Array}               – filtered flat list (same objects, not tree nodes)
 */
export function getValidTopicParents(topics, editingId = null) {
    if (!editingId) return topics;
    const excluded = getDescendantIds(editingId, topics);
    excluded.add(editingId);
    return topics.filter((t) => !excluded.has(t.id));
}
