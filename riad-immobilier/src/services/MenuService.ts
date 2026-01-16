import { apiClient, ApiResponse } from './apiClient';

export interface Menu {
    id: number;
    nom: string;
    created_at?: string;
    updated_at?: string;
}

export const menusApi = {
    getAll: async (): Promise<Menu[]> => {
        const response = await apiClient.get<Menu[]>('/menus');
        return response.data;
    },

    create: async (data: Omit<Menu, 'id' | 'created_at' | 'updated_at'>): Promise<ApiResponse<Menu>> => {
        const response = await apiClient.post('/menus', data);
        return response.data;
    },

    update: async (id: number, data: Partial<Menu>): Promise<ApiResponse<Menu>> => {
        const response = await apiClient.put(`/menus/${id}`, data);
        return response.data;
    },

    delete: async (id: number): Promise<ApiResponse<void>> => {
        const response = await apiClient.delete(`/menus/${id}`);
        return response.data;
    },
};

export interface Autorisation {
    id: number;
    user_id: number;
    menu_id: number;
    peut_ajouter: boolean;
    peut_modifier: boolean;
    peut_supprimer: boolean;
    acces_menu: boolean;
    menu?: Menu;
    created_at?: string;
    updated_at?: string;
}

export interface AutorisationRequest {
    autorisations: Array<{
        menu_id: number;
        acces_menu: boolean;
        peut_ajouter: boolean;
        peut_modifier: boolean;
        peut_supprimer: boolean;
    }>;
}

export const autorisationsApi = {
    getByUserId: async (userId: number): Promise<Autorisation[]> => {
        const response = await apiClient.get<Autorisation[]>(`/autorisations/${userId}`);
        return response.data;
    },

    createOrUpdate: async (userId: number, data: AutorisationRequest): Promise<ApiResponse<void>> => {
        const response = await apiClient.post(`/autorisations/${userId}`, data);
        return response.data;
    },

    delete: async (userId: number): Promise<ApiResponse<void>> => {
        const response = await apiClient.delete(`/autorisations/${userId}`);
        return response.data;
    },
};
