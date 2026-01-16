import { apiClient, ApiResponse } from './apiClient';

export interface Lokataire {
    id: number;
    nom_complet: string;
    numero: string;
    email?: string;
    carte_identite: string;
    numero_piece: string;
    photo?: string;
    profession?: string;
    statut: string;
    created_at?: string;
    updated_at?: string;
}

export const lokatairesApi = {
    getAll: async (): Promise<Lokataire[]> => {
        const response = await apiClient.get<Lokataire[]>('/lokataires');
        return response.data;
    },

    create: async (data: FormData): Promise<ApiResponse<Lokataire>> => {
        const response = await apiClient.post('/lokataires', data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    update: async (id: number, data: FormData): Promise<ApiResponse<Lokataire>> => {
        const response = await apiClient.put(`/lokataires/${id}`, data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    delete: async (id: number): Promise<ApiResponse<void>> => {
        const response = await apiClient.delete(`/lokataires/${id}`);
        return response.data;
    },
};
