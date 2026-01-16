import { apiClient } from './apiClient';

export interface Agency {
    id: number;
    nom: string;
    logo: string | null;
    email: string;
    contact: string | null;
    statut: string;
    // Add other fields as necessary
}

export const agencyApi = {
    updateLogo: async (file: File): Promise<{ message: string; logo_url: string }> => {
        const formData = new FormData();
        formData.append('logo', file);

        const response = await apiClient.post<{ message: string; logo_url: string }>('/agency/logo', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    getProfile: async (): Promise<Agency> => {
        const response = await apiClient.get<Agency>('/agency/profile');
        return response.data;
    }
};
