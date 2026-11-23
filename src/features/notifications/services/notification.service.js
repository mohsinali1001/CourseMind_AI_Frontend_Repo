import { apiClient, unwrap } from '@/services/apiClient';

/**
 * Notification Service - Axios client integration for Stage F4.
 * Interacts with:
 * - GET /notifications?limit=
 * - PATCH /notifications/:id/read
 */
export const notificationService = {
    /**
     * Fetch user's latest notifications and total unread count.
     * @param {number} [limit=30] Number of notifications to fetch (1-100)
     * @returns {Promise<{ notifications: Array<object>, unread_count: number }>}
     */
    async list(limit = 30) {
        const response = await apiClient.get('/notifications', {
            params: { limit },
        });
        return unwrap(response);
    },

    /**
     * Mark an individual notification as read.
     * @param {string} id Notification UUID
     * @returns {Promise<object>} The updated notification record
     */
    async markRead(id) {
        const response = await apiClient.patch(`/notifications/${id}/read`);
        return unwrap(response);
    },
};

export default notificationService;
