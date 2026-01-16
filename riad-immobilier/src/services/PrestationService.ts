import { apiClient, ApiResponse } from './apiClient';

export interface Prestation {
    id: number;
    proprietaire_id: number;
    logement_id: number;
    lokataire_id: number;
    libelle_prestation: string;
    prestataire: string;
    montant: number;
    commission_percentage?: number;
    commission_amount?: number;
    tax_amount?: number;
    date_entree: string;
    statut: 'actif' | 'en_attente';
    proprietaire?: {
        id: number;
        nom_complet: string;
    };
    logement?: {
        id: number;
        titre: string;
        ville: string;
        commune: string;
    };
    lokataire?: {
        id: number;
        nom_complet: string;
    };
    created_at?: string;
    updated_at?: string;
}

export const prestationsApi = {
    getAll: async (): Promise<Prestation[]> => {
        const response = await apiClient.get<Prestation[]>('/prestations');
        return response.data;
    },

    create: async (data: Omit<Prestation, 'id' | 'created_at' | 'updated_at' | 'proprietaire' | 'logement' | 'lokataire'>): Promise<ApiResponse<Prestation>> => {
        const response = await apiClient.post('/prestations', data);
        return response.data;
    },

    update: async (id: number, data: Partial<Prestation>): Promise<ApiResponse<Prestation>> => {
        const response = await apiClient.put(`/prestations/${id}`, data);
        return response.data;
    },

    delete: async (id: number): Promise<ApiResponse<void>> => {
        const response = await apiClient.delete(`/prestations/${id}`);
        return response.data;
    },

    downloadReceipt: (id: number) => {
        window.open(`${apiClient.defaults.baseURL}/prestations/${id}/receipt`, '_blank');
    },

    exportHistory: async (filters: { ville?: string, commune?: string, period_type: string, period_value: string, statut: string }): Promise<void> => {
        const response = await apiClient.get('/prestations/export', {
            params: filters,
            responseType: 'blob',
        });

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `Historique_Payouts_${new Date().toISOString().split('T')[0]}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
    },
};
