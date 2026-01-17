import { apiClient } from './apiClient';
import type { User } from './PersonnelService';

export interface LoginRequest {
    email: string;
    password: string;
    login_type: 'agency' | 'system';
}

export interface AuthResponse {
    message: string;
    token: string;
    user?: User;
    client?: any;
    details?: string;
}

export const authApi = {
    loginUser: async (data: LoginRequest): Promise<AuthResponse> => {
        const response = await apiClient.post<AuthResponse>('/auth/login-user', data);
        if (response.data.token) {
            localStorage.setItem('auth_token', response.data.token);
            localStorage.setItem('auth_user', JSON.stringify(response.data.user));
        }
        return response.data;
    },

    loginClient: async (data: { email: string; contact: string }): Promise<AuthResponse> => {
        const response = await apiClient.post<AuthResponse>('/auth/login-client', data);
        if (response.data.token) {
            localStorage.setItem('auth_token', response.data.token);
            localStorage.setItem('auth_client', JSON.stringify(response.data.client));
        }
        return response.data;
    },

    logout: async (): Promise<void> => {
        await apiClient.post('/auth/logout');
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        localStorage.removeItem('auth_client');
    },

    getCurrentUser: async (): Promise<User> => {
        const response = await apiClient.get('/user');
        return response.data;
    },

    requestPasswordReset: async (email: string): Promise<{ message: string }> => {
        const response = await apiClient.post<{ message: string }>('/auth/forgot-password', { email });
        return response.data;
    },
};
