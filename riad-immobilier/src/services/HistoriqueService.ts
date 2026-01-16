import { apiClient } from './apiClient';

export interface HistoriqueItem {
    id: number;
    user_id?: number;
    type: 'paiement' | 'devis' | 'logement' | 'locataire' | 'proprietaire' | 'prestation' | 'commission' | 'etat_des_lieux';
    action: 'cree' | 'modifie' | 'supprime' | 'rejete' | 'non_paye' | 'paye' | 'active' | 'desactive';
    description: string;
    montant?: number;
    details?: string;
    metadata?: any;
    user?: {
        id: number;
        nom_complet: string;
    };
    created_at: string;
    updated_at: string;
}

export const historiqueApi = {
    getAll: async (filters?: {
        type?: string;
        action?: string;
        date_from?: string;
        date_to?: string;
    }): Promise<HistoriqueItem[]> => {
        const params = new URLSearchParams();
        if (filters?.type) params.append('type', filters.type);
        if (filters?.action) params.append('action', filters.action);
        if (filters?.date_from) params.append('date_from', filters.date_from);
        if (filters?.date_to) params.append('date_to', filters.date_to);

        const response = await apiClient.get<HistoriqueItem[]>(`/historique?${params.toString()}`);
        return response.data;
    },
};
