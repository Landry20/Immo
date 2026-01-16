import { apiClient, ApiResponse } from './apiClient';

export interface Logement {
    id: number;
    proprietaire_id: number;
    titre: string;
    ville: string;
    commune?: string;
    adresse: string;
    type_maison: string;
    categorie: 'vente' | 'location';
    prix: number;
    mois_caution?: number;
    mois_avance?: number;
    nombre_pieces?: number;
    nombre_douches?: number;
    nombre_cuisines?: number;
    superficie?: string;
    image?: string;
    video?: string;
    statut: string;
    proprietaire?: {
        id: number;
        nom_complet: string;
        contact: string;
    };
    created_at?: string;
    updated_at?: string;
}

export const logementsApi = {
    getAll: async (): Promise<Logement[]> => {
        const response = await apiClient.get<Logement[]>('/logements');
        return response.data;
    },

    getById: async (id: number): Promise<Logement> => {
        const response = await apiClient.get<Logement>(`/logements/${id}`);
        return response.data;
    },

    create: async (data: FormData): Promise<ApiResponse<Logement>> => {
        const response = await apiClient.post('/logements', data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    update: async (id: number, data: FormData): Promise<ApiResponse<Logement>> => {
        const response = await apiClient.post(`/logements/${id}`, data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    delete: async (id: number): Promise<ApiResponse<void>> => {
        const response = await apiClient.delete(`/logements/${id}`);
        return response.data;
    },
};
