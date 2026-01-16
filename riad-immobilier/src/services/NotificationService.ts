import { apiClient } from './apiClient';

export interface Notification {
    id: string;
    title: string;
    message: string;
    permissions?: string[];
    read: boolean;
    date: string;
}

export const notificationsApi = {
    getAll: async (): Promise<{ notifications: Notification[], unread_count: number }> => {
        const response = await apiClient.get('/notifications');
        return response.data;
    },

    markAsRead: async (id: string): Promise<void> => {
        await apiClient.patch(`/notifications/${id}/read`);
    },

    markAllAsRead: async (): Promise<void> => {
        await apiClient.patch('/notifications/read-all');
    },
};
