// Configuration de l'API Laravel
const LARAVEL_API_URL = import.meta.env.VITE_LARAVEL_API_URL || 'http://localhost:8000/api';

// Helper pour les appels API
async function apiCall(endpoint: string, options?: RequestInit) {
  const token = localStorage.getItem('token');
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options?.headers,
  };

  const response = await fetch(`${LARAVEL_API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Erreur réseau' }));
    throw new Error(error.message || 'Erreur API');
  }

  return response.json();
}

// === AUTHENTIFICATION ENTREPRISE ===
export const companyAuth = {
  login: async (email: string, password: string) => {
    return apiCall('/company/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
  
  logout: async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('company');
  },
};

// === AUTHENTIFICATION ADMIN SYSTÈME ===
export const systemAdminAuth = {
  login: async (email: string, password: string) => {
    return apiCall('/system-admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
  
  logout: async () => {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
  },
};

// === GESTION DES ENTREPRISES (Admin Système) ===
export const companiesApi = {
  getAll: async () => {
    return apiCall('/system-admin/companies');
  },
  
  create: async (data: {
    name: string;
    email: string;
    password: string;
  }) => {
    return apiCall('/system-admin/companies', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  update: async (id: string, data: Partial<{
    name: string;
    email: string;
    is_active: boolean;
  }>) => {
    return apiCall(`/system-admin/companies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  
  toggleStatus: async (id: string) => {
    return apiCall(`/system-admin/companies/${id}/toggle-status`, {
      method: 'POST',
    });
  },
};

// === GESTION DES MODULES ===
export const modulesApi = {
  getAll: async () => {
    return apiCall('/modules');
  },
  
  getCompanyModules: async (companyId: string) => {
    return apiCall(`/companies/${companyId}/modules`);
  },
  
  subscribe: async (companyId: string, moduleId: string) => {
    return apiCall(`/system-admin/companies/${companyId}/modules/${moduleId}/subscribe`, {
      method: 'POST',
    });
  },
  
  unsubscribe: async (companyId: string, moduleId: string) => {
    return apiCall(`/system-admin/companies/${companyId}/modules/${moduleId}/unsubscribe`, {
      method: 'POST',
    });
  },
};

// === GESTION DES PAIEMENTS ===
export const paymentsApi = {
  getCompanyPayments: async (companyId: string) => {
    return apiCall(`/system-admin/companies/${companyId}/payments`);
  },
  
  recordPayment: async (companyId: string, moduleId: string, data: {
    amount: number;
    payment_date: string;
  }) => {
    return apiCall(`/system-admin/companies/${companyId}/modules/${moduleId}/payment`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};
