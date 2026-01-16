import { apiClient, ApiResponse } from './apiClient';

export interface Message {
    id: number;
    client_id: number;
    user_id?: number;
    logement_id?: number;
    message: string;
    sender_type: 'client' | 'admin' | 'employe';
    is_read: boolean;
    created_at: string;
    updated_at: string;
    client?: {
        id: number;
        nom_complet: string;
        email: string;
        contact: string;
    };
    user?: {
        id: number;
        nom_complet: string;
        email: string;
        role: string;
    };
    logement?: {
        id: number;
        titre: string;
        ville: string;
        prix: number;
    };
}

export const messagesApi = {
    // Récupérer tous les messages
    getAll: async (filters?: { client_id?: number; logement_id?: number; unread_only?: boolean }): Promise<Message[]> => {
        const params = new URLSearchParams();
        if (filters?.client_id) params.append('client_id', filters.client_id.toString());
        if (filters?.logement_id) params.append('logement_id', filters.logement_id.toString());
        if (filters?.unread_only) params.append('unread_only', 'true');

        const response = await apiClient.get<Message[]>(`/messages/admin?${params.toString()}`);
        return response.data;
    },

    // Répondre à un message
    reply: async (messageId: number, message: string): Promise<ApiResponse<Message>> => {
        const response = await apiClient.post(`/messages/admin/reply/${messageId}`, { message });
        return response.data;
    },

    // Marquer comme lu
    markAsRead: async (messageId: number): Promise<ApiResponse<Message>> => {
        const response = await apiClient.patch(`/messages/admin/read/${messageId}`);
        return response.data;
    },

    // Marquer tous les messages d'un client comme lus
    markAllAsRead: async (clientId: number): Promise<ApiResponse<void>> => {
        const response = await apiClient.patch(`/messages/admin/read-all/${clientId}`);
        return response.data;
    },

    // Compter les messages non lus
    getUnreadCount: async (): Promise<{ unread_count: number }> => {
        const response = await apiClient.get('/messages/admin/unread-count');
        return response.data;
    },
};
