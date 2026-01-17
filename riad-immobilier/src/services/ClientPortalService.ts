import { apiClient } from './apiClient';

export interface ClientDashboardData {
    client_type: 'proprietaire' | 'locataire';
    nom_complet: string;
    stats?: {
        total_biens: number;
        biens_loues: number;
        revenus_totaux?: number;
    };
    biens?: any[];
    location?: any;
    rent_history?: any[];
}

export const clientPortalApi = {
    getDashboard: async (): Promise<ClientDashboardData> => {
        const response = await apiClient.get<ClientDashboardData>('/client-portal/dashboard');
        return response.data;
    },
    getOwnerAssets: async (): Promise<any[]> => {
        const response = await apiClient.get<any[]>('/client-portal/owner/assets');
        return response.data;
    },
    getTenantRentHistory: async (): Promise<any[]> => {
        const response = await apiClient.get<any[]>('/client-portal/tenant/rent-history');
        return response.data;
    },
    getDocuments: async (): Promise<any[]> => {
        const response = await apiClient.get<any[]>('/client-portal/documents');
        return response.data;
    },
    getMessages: async (): Promise<any[]> => {
        const response = await apiClient.get<any[]>('/client-portal/messages');
        return response.data;
    }
};
