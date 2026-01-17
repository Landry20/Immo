import { apiClient, ApiResponse } from './apiClient';
import { Logement } from './LogementService';

export interface Proprietaire {
    id: number;
    nom_complet: string;
    email?: string;
    contact: string;
    ville: string;
    commune: string;
    type_piece?: string;
    photo_piece_recto?: string;
    photo_piece_verso?: string;
    numero_piece_identite: string;
    logements?: Logement[];
    logements_count?: number;
    created_at?: string;
    updated_at?: string;
}

export const proprietairesApi = {
    getAll: async (): Promise<Proprietaire[]> => {
        const response = await apiClient.get<Proprietaire[]>('/proprietaires');
        return response.data;
    },

    getById: async (id: number): Promise<Proprietaire> => {
        const response = await apiClient.get<Proprietaire>(`/proprietaires/${id}`);
        return response.data;
    },

    create: async (data: FormData): Promise<ApiResponse<Proprietaire>> => {
        const response = await apiClient.post('/proprietaires', data);
        return response.data;
    },

    update: async (id: number, data: FormData): Promise<ApiResponse<Proprietaire>> => {
        const response = await apiClient.put(`/proprietaires/${id}`, data);
        return response.data;
    },

    delete: async (id: number): Promise<ApiResponse<void>> => {
        const response = await apiClient.delete(`/proprietaires/${id}`);
        return response.data;
    },
};
