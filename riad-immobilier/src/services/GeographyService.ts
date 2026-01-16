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
        const response = await apiClient.get<Ville[]>('/system/villes');
        return response.data;
    },

    getCommunes: async (villeId: number): Promise<Commune[]> => {
        const response = await apiClient.get<Commune[]>(`/system/villes/${villeId}/communes`);
        return response.data;
    },
};
