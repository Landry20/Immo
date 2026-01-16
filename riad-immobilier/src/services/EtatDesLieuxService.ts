import { apiClient, ApiResponse } from './apiClient';
import { Location } from './LocationService';
import { Logement } from './LogementService';
import { Lokataire } from './LokataireService';

export interface EtatDesLieux {
    id: number;
    location_id?: number;
    logement_id: number;
    lokataire_id: number;
    type: 'entree' | 'sortie';
    date_constat: string;
    commentaire?: string;
    items: Array<{ piece: string; etat: string; commentaire?: string; prix_arrangement?: number; images?: string[] }>;
    montant_total_reparation: number;
    caution_remboursee: boolean;
    reste_a_payer: number;
    created_at?: string;
    updated_at?: string;
    location?: Location;
    logement?: Logement;
    locataire?: Lokataire;
    lokataire?: Lokataire;
}

export const etatsDesLieuxApi = {
    getAll: async (): Promise<EtatDesLieux[]> => {
        const response = await apiClient.get<EtatDesLieux[]>('/etats-des-lieux');
        return response.data;
    },

    create: async (data: Partial<EtatDesLieux>): Promise<ApiResponse<EtatDesLieux>> => {
        const response = await apiClient.post('/etats-des-lieux', data);
        return response.data;
    },

    update: async (id: number, data: Partial<EtatDesLieux>): Promise<ApiResponse<EtatDesLieux>> => {
        const response = await apiClient.put(`/etats-des-lieux/${id}`, data);
        return response.data;
    },

    delete: async (id: number): Promise<ApiResponse<void>> => {
        const response = await apiClient.delete(`/etats-des-lieux/${id}`);
        return response.data;
    },
    exportPdf: (id: number) => {
        window.open(`${apiClient.defaults.baseURL}/etats-des-lieux/${id}/pdf`, '_blank');
    }
};
