import { apiClient, ApiResponse } from './apiClient';
import { User } from './PersonnelService';

export interface Immobiliere {
    id: number;
    nom: string;
    logo: string | null;
    email: string;
    contact: string | null;
    statut: 'actif' | 'blocké';
    is_sold: boolean;
    expires_at: string | null;
    users_count?: number;
    users?: User[];
    created_at: string;
    updated_at: string;
    ville_id?: number;
    commune_id?: number;
    ville?: { id: number; nom: string };
    commune?: { id: number; nom: string };
}

export interface SystemStats {
    total_immobilieres: number;
    active_immobilieres: number;
    blocked_immobilieres: number;
    total_company_admins: number;
    total_platform_users: number;
    revenue_overview: {
        sold_sites: number;
        rented_sites: number;
    };
    recent_activities: Array<{
        type: string;
        title: string;
        description: string;
        time: string;
        color: string;
    }>;
    subscription_distribution: {
        pro: number;
        monthly: number;
        trial: number;
    };
}

export const systemApi = {
    getImmobilieres: async (): Promise<Immobiliere[]> => {
        const response = await apiClient.get<Immobiliere[]>('/system/immobilieres');
        return response.data;
    },

    createImmobiliere: async (data: Partial<Immobiliere>): Promise<ApiResponse<Immobiliere>> => {
        const response = await apiClient.post('/system/immobilieres', data);
        return response.data;
    },

    updateImmobiliere: async (id: number, data: Partial<Immobiliere>): Promise<ApiResponse<Immobiliere>> => {
        const response = await apiClient.put(`/system/immobilieres/${id}`, data);
        return response.data;
    },

    getStats: async (): Promise<SystemStats> => {
        const response = await apiClient.get<SystemStats>('/system/stats');
        return response.data;
    },

    createCompanyAdmin: async (id: number, data: any): Promise<ApiResponse<User>> => {
        const response = await apiClient.post(`/system/immobilieres/${id}/admins`, data);
        return response.data;
    },

    resetAdminPassword: async (id: number): Promise<ApiResponse<User>> => {
        const response = await apiClient.post(`/system/admins/${id}/reset-password`);
        return response.data;
    },

    getSystemAdmins: async (): Promise<User[]> => {
        const response = await apiClient.get<User[]>('/system/admins');
        return response.data;
    },

    getLogs: async (): Promise<any[]> => {
        const response = await apiClient.get<any[]>('/system/logs');
        return response.data;
    },

    getSettings: async (): Promise<any> => {
        const response = await apiClient.get<any>('/system/settings');
        return response.data;
    },

    getGeography: async (): Promise<any[]> => {
        const response = await apiClient.get<any[]>('/system/geography');
        return response.data;
    },

    deleteImmobiliere: async (id: number): Promise<void> => {
        await apiClient.delete(`/system/immobilieres/${id}`);
    },

    deleteCompanyAdmin: async (id: number): Promise<void> => {
        await apiClient.delete(`/system/immobilieres/${id}/admins`);
    },

    sendWarning: async (id: number, messageType: string): Promise<void> => {
        await apiClient.post(`/system/immobilieres/${id}/warning`, { type: messageType });
    },
};
