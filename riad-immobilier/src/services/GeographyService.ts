import { apiClient } from './apiClient';

export interface Ville {
    id: number;
    nom: string;
}

export interface Commune {
    id: number;
    ville_id: number;
    nom: string;
}

export const geographyApi = {
    getVilles: async (): Promise<Ville[]> => {
        const response = await apiClient.get<Ville[]>('/geography/villes');
        return response.data;
    },

    getCommunes: async (villeId: number): Promise<Commune[]> => {
        const response = await apiClient.get<Commune[]>(`/geography/villes/${villeId}/communes`);
        return response.data;
    },
};
