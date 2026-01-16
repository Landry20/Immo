import { apiClient, ApiResponse } from './apiClient';

export interface Commission {
    id: number;
    prestation_id: number;
    montant_paiement: number;
    taux_commission: number;
    montant_commission: number;
    date_calcul: string;
    prestation?: {
        id: number;
        montant: number;
        lokataire?: {
            id: number;
            nom_complet: string;
        };
        logement?: {
            id: number;
            titre: string;
        };
    };
    created_at?: string;
    updated_at?: string;
}

export const commissionsApi = {
    getAll: async (): Promise<Commission[]> => {
        const response = await apiClient.get<Commission[]>('/commissions');
        return response.data;
    },

    getStats: async (): Promise<{
        total_commissions: number;
        total_paiements: number;
        nombre_commissions: number;
    }> => {
        const response = await apiClient.get('/commissions/stats');
        return response.data;
    },

    calculateFromPrestation: async (prestationId: number): Promise<ApiResponse<Commission>> => {
        const response = await apiClient.post(`/commissions/calculate/${prestationId}`);
        return response.data;
    },
};
