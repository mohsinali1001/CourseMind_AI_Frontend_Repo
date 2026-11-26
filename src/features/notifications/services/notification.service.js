import { apiClient, unwrap } from '@/services/apiClient';

/**
 * Notification Service - Axios client integration for Stage F4.
 * Interacts strictly with:
 * - GET /notifications?limit=
 * - PATCH /notifications/:id/read
 */
export async function getNotifications({ limit = 30 } = {}) {
    const response = await apiClient.get('/notifications', {
        params: { limit },
    });
    const raw = unwrap(response);
    const notifications = Array.isArray(raw?.notifications)
        ? raw.notifications
        : Array.isArray(raw)
        ? raw
        : [];
    const unreadCount = Number(raw?.unread_count ?? 0);

    return {
        notifications,
        unreadCount,
        unread_count: unreadCount,
    };
}

export async function markNotificationRead(notificationId) {
    const response = await apiClient.patch(`/notifications/${notificationId}/read`);
    return unwrap(response);
}

export const notificationService = {
    getNotifications,
    markNotificationRead,
    list: (limit = 30) => getNotifications({ limit }),
    markRead: (id) => markNotificationRead(id),
};

export default notificationService;
