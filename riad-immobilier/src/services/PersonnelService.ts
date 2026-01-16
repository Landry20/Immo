import { apiClient, ApiResponse } from './apiClient';

export interface User {
    id: number;
    nom_complet: string;
    email: string;
    contact?: string;
    role: 'admin' | 'employee' | 'employe';
    statut: boolean | 'actif' | 'inactif';
    permissions?: string[];
    visible_password?: string;
    immobiliere_id?: number | null;
    immobiliere?: any; // To hold the company data
    created_at?: string;
    updated_at?: string;
}

export const usersApi = {
    getAll: async (): Promise<User[]> => {
        const response = await apiClient.get<User[]>('/users');
        return response.data;
    },

    getById: async (id: number): Promise<User> => {
        const response = await apiClient.get<User>(`/users/${id}`);
        return response.data;
    },

    update: async (id: number, data: Partial<User & { password?: string; password_confirmation?: string }>): Promise<ApiResponse<User>> => {
        const response = await apiClient.put(`/users/${id}`, data);
        return response.data;
    },

    delete: async (id: number): Promise<ApiResponse<void>> => {
        const response = await apiClient.delete(`/users/${id}`);
        return response.data;
    },

    toggleStatut: async (id: number): Promise<ApiResponse<User>> => {
        const response = await apiClient.patch(`/users/${id}/toggle`);
        return response.data;
    },
};

export const personnelApi = {
    getAll: async (): Promise<User[]> => {
        const response = await apiClient.get<User[]>('/personnel');
        return response.data;
    },

    create: async (data: { nom_complet: string; email: string; contact?: string; role: 'admin' | 'employe' }): Promise<ApiResponse<User>> => {
        const response = await apiClient.post<ApiResponse<User>>('/personnel', data);
        return response.data;
    },

    getDetails: async (id: number): Promise<User> => {
        const response = await apiClient.get<User>(`/personnel/${id}`);
        return response.data;
    },

    updatePermissions: async (id: number, permissions: string[]): Promise<ApiResponse<User>> => {
        const response = await apiClient.put<ApiResponse<User>>(`/personnel/${id}/permissions`, { permissions });
        return response.data;
    },

    update: async (id: number, data: Partial<User>): Promise<ApiResponse<User>> => {
        const response = await apiClient.put<ApiResponse<User>>(`/personnel/${id}`, data);
        return response.data;
    },

    resetPassword: async (id: number): Promise<ApiResponse<User>> => {
        const response = await apiClient.post<ApiResponse<User>>(`/personnel/${id}/reset-password`);
        return response.data;
    },
};
