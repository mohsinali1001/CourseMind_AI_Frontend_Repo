/**
 * TanStack Query key factory for user notifications.
 */
export const notificationKeys = {
    all: ['notifications'],
    lists: () => [...notificationKeys.all, 'list'],
    list: (limit = 30) => [...notificationKeys.lists(), { limit }],
};

export default notificationKeys;
