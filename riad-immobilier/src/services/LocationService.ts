import { apiClient, ApiResponse } from './apiClient';
import { Logement } from './LogementService';
import { Lokataire } from './LokataireService';

export interface Location {
    id: number;
    logement_id: number;
    locataire_id: number;
    date_debut: string;
    date_fin?: string;
    montant_loyer: number;
    caution_versee?: number;
    statut: 'actif' | 'termine' | 'resilie' | 'suspendu';
    logement?: Logement;
    locataire?: Lokataire;
    created_at?: string;
}

export const locationsApi = {
    getAll: async (): Promise<Location[]> => {
        const response = await apiClient.get<Location[]>('/locations');
        return response.data;
    },

    create: async (data: any): Promise<ApiResponse<Location>> => {
        const response = await apiClient.post('/locations', data);
        return response.data;
    },

    update: async (id: number, data: any): Promise<ApiResponse<Location>> => {
        const response = await apiClient.put(`/locations/${id}`, data);
        return response.data;
    },

    toggleStatus: async (id: number): Promise<ApiResponse<Location>> => {
        const response = await apiClient.patch(`/locations/${id}/toggle-status`);
        return response.data;
    },

    terminate: async (id: number): Promise<ApiResponse<void>> => {
        const response = await apiClient.post(`/locations/${id}/terminate`);
        return response.data;
    },
};
