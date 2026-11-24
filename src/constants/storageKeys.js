export const STORAGE_KEYS = Object.freeze({
    SESSION: 'coursemind.session',
    CHAT_PREFERENCES: 'coursemind.chat.preferences',
});

/**
 * Returns the storage key for chat preferences for a specific course or global.
 * @param {string} [courseId]
 * @returns {string}
 */
export function getChatPreferencesStorageKey(courseId) {
    return courseId ? `${STORAGE_KEYS.CHAT_PREFERENCES}.${courseId}` : STORAGE_KEYS.CHAT_PREFERENCES;
}
