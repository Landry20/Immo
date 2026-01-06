import axios, { AxiosInstance, AxiosError } from 'axios';

// Configuration de l'API
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// Créer une instance axios avec configuration par défaut
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Intercepteur pour ajouter le token d'authentification
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Types
export interface ApiResponse<T> {
  message?: string;
  data?: T;
  [key: string]: any;
}

// ========== GEOGRAPHY ==========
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
    const response = await apiClient.get<Ville[]>('/villes');
    return response.data;
  },

  getCommunes: async (villeId: number): Promise<Commune[]> => {
    const response = await apiClient.get<Commune[]>(`/villes/${villeId}/communes`);
    return response.data;
  },
};

// ========== AUTHENTIFICATION ==========
export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user?: User;
  client?: any;
}

export const authApi = {
  // Connexion utilisateur (admin/employé)
  loginUser: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login-user', data);
    if (response.data.token) {
      localStorage.setItem('auth_token', response.data.token);
      localStorage.setItem('auth_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  // Déconnexion
  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  },

  // Obtenir l'utilisateur actuel
  getCurrentUser: async (): Promise<User> => {
    const response = await apiClient.get('/user');
    return response.data;
  },
};

export interface Message {
  id: number;
  client_id: number;
  user_id?: number;
  logement_id?: number;
  message: string;
  sender_type: 'client' | 'admin' | 'employe';
  is_read: boolean;
  created_at: string;
  updated_at: string;
  client?: {
    id: number;
    nom_complet: string;
    email: string;
    contact: string;
  };
  user?: {
    id: number;
    nom_complet: string;
    email: string;
    role: string;
  };
  logement?: {
    id: number;
    titre: string;
    ville: string;
    prix: number;
  };
}

// API Messages pour Admin/Employé
export const messagesApi = {
  // Récupérer tous les messages
  getAll: async (filters?: { client_id?: number; logement_id?: number; unread_only?: boolean }): Promise<Message[]> => {
    const params = new URLSearchParams();
    if (filters?.client_id) params.append('client_id', filters.client_id.toString());
    if (filters?.logement_id) params.append('logement_id', filters.logement_id.toString());
    if (filters?.unread_only) params.append('unread_only', 'true');

    const response = await apiClient.get<Message[]>(`/messages/admin?${params.toString()}`);
    return response.data;
  },

  // Répondre à un message
  reply: async (messageId: number, message: string): Promise<ApiResponse<Message>> => {
    const response = await apiClient.post(`/messages/admin/reply/${messageId}`, { message });
    return response.data;
  },

  // Marquer comme lu
  markAsRead: async (messageId: number): Promise<ApiResponse<Message>> => {
    const response = await apiClient.patch(`/messages/admin/read/${messageId}`);
    return response.data;
  },

  // Marquer tous les messages d'un client comme lus
  markAllAsRead: async (clientId: number): Promise<ApiResponse<void>> => {
    const response = await apiClient.patch(`/messages/admin/read-all/${clientId}`);
    return response.data;
  },

  // Compter les messages non lus
  getUnreadCount: async (): Promise<{ unread_count: number }> => {
    const response = await apiClient.get('/messages/admin/unread-count');
    return response.data;
  },
};

// ========== LOCATIONS (CONTRATS) ==========
export interface Location {
  id: number;
  logement_id: number;
  locataire_id: number;
  date_debut: string;
  date_fin?: string;
  montant_loyer: number;
  caution_versee?: number;
  statut: 'actif' | 'termine' | 'resilie' | 'suspendu';
  logement?: Logement;
  locataire?: Lokataire;
  created_at?: string;
}

// ========== ÉTATS DES LIEUX ==========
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

export const locationsApi = {
  getAll: async (): Promise<Location[]> => {
    const response = await apiClient.get<Location[]>('/locations');
    return response.data;
  },

  create: async (data: any): Promise<ApiResponse<Location>> => {
    const response = await apiClient.post('/locations', data);
    return response.data;
  },

  update: async (id: number, data: any): Promise<ApiResponse<Location>> => {
    const response = await apiClient.put(`/locations/${id}`, data);
    return response.data;
  },

  toggleStatus: async (id: number): Promise<ApiResponse<Location>> => {
    const response = await apiClient.patch(`/locations/${id}/toggle-status`);
    return response.data;
  },

  terminate: async (id: number): Promise<ApiResponse<void>> => {
    const response = await apiClient.post(`/locations/${id}/terminate`);
    return response.data;
  },
};

// ========== LOGEMENTS ==========
export interface Logement {
  id: number;
  proprietaire_id: number;
  titre: string;
  ville: string;
  commune?: string;
  adresse: string;
  type_maison: string;
  categorie: 'vente' | 'location';
  prix: number;
  mois_caution?: number;
  mois_avance?: number;
  nombre_pieces?: number;
  nombre_douches?: number;
  nombre_cuisines?: number;
  superficie?: string;
  image?: string;
  video?: string;
  statut: string;
  proprietaire?: {
    id: number;
    nom_complet: string;
    contact: string;
  };
  created_at?: string;
  updated_at?: string;
}

export const logementsApi = {
  getAll: async (): Promise<Logement[]> => {
    const response = await apiClient.get<Logement[]>('/logements');
    return response.data;
  },

  getById: async (id: number): Promise<Logement> => {
    const response = await apiClient.get<Logement>(`/logements/${id}`);
    return response.data;
  },

  create: async (data: FormData): Promise<ApiResponse<Logement>> => {
    const response = await apiClient.post('/logements', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  update: async (id: number, data: FormData): Promise<ApiResponse<Logement>> => {
    const response = await apiClient.post(`/logements/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/logements/${id}`);
    return response.data;
  },
};

// ========== PROPRIETAIRES ==========
export interface Proprietaire {
  id: number;
  nom_complet: string;
  contact: string;
  ville: string;
  commune: string;
  type_piece?: string;
  photo_piece_recto?: string;
  photo_piece_verso?: string;
  numero_piece_identite: string;
  logements?: Logement[];
  logements_count?: number; // Nombre de logements (from withCount)
  created_at?: string;
  updated_at?: string;
}

export const proprietairesApi = {
  getAll: async (): Promise<Proprietaire[]> => {
    const response = await apiClient.get<Proprietaire[]>('/proprietaires');
    return response.data;
  },

  getById: async (id: number): Promise<Proprietaire> => {
    const response = await apiClient.get<Proprietaire>(`/proprietaires/${id}`);
    return response.data;
  },

  create: async (data: FormData): Promise<ApiResponse<Proprietaire>> => {
    const response = await apiClient.post('/proprietaires', data);
    return response.data;
  },

  update: async (id: number, data: FormData): Promise<ApiResponse<Proprietaire>> => {
    const response = await apiClient.put(`/proprietaires/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/proprietaires/${id}`);
    return response.data;
  },
};


// ========== LOCATAIRES ==========
export interface Lokataire {
  id: number;
  nom_complet: string;
  numero: string;
  email?: string;
  carte_identite: string;
  numero_piece: string;
  photo?: string;
  profession?: string;
  statut: string;
  created_at?: string;
  updated_at?: string;
}

export const lokatairesApi = {
  getAll: async (): Promise<Lokataire[]> => {
    const response = await apiClient.get<Lokataire[]>('/lokataires');
    return response.data;
  },

  create: async (data: FormData): Promise<ApiResponse<Lokataire>> => {
    const response = await apiClient.post('/lokataires', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  update: async (id: number, data: FormData): Promise<ApiResponse<Lokataire>> => {
    const response = await apiClient.put(`/lokataires/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/lokataires/${id}`);
    return response.data;
  },
};

// ========== PRESTATIONS ==========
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
    const params = new URLSearchParams();
    if (filters.ville) params.append('ville', filters.ville);
    if (filters.commune) params.append('commune', filters.commune);
    params.append('period_type', filters.period_type);
    params.append('period_value', filters.period_value);
    params.append('statut', filters.statut);

    // Construction de l'URL complète avec les paramètres
    const baseUrl = apiClient.defaults.baseURL || 'http://localhost:8000/api';
    const token = localStorage.getItem('token');

    // Pour télécharger un fichier généré par le backend, on peut soit utiliser axios avec blob,
    // soit ouvrir une fenêtre si c'est une requête GET simple.
    // Utilisons axios pour gérer l'auth correctement (header Authorization).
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

// ========== UTILISATEURS ==========
export interface User {
  id: number;
  nom_complet: string;
  email: string;
  contact?: string;
  role: 'admin' | 'employee' | 'employe'; // 'employe' legacy, check backend
  statut: boolean | 'actif' | 'inactif'; // check backend
  permissions?: string[]; // New: List of allowed paths
  visible_password?: string; // New: For admin only
  created_at?: string;
  updated_at?: string;
}

export const usersApi = {
  getAll: async (): Promise<User[]> => {
    const response = await apiClient.get<User[]>('/users');
    return response.data;
  },

  getById: async (id: number): Promise<User> => {
    const response = await apiClient.get<User>(`/users/${id}`);
    return response.data;
  },

  update: async (id: number, data: Partial<User & { password?: string; password_confirmation?: string }>): Promise<ApiResponse<User>> => {
    const response = await apiClient.put(`/users/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/users/${id}`);
    return response.data;
  },

  toggleStatut: async (id: number): Promise<ApiResponse<User>> => {
    const response = await apiClient.patch(`/users/${id}/toggle`);
    return response.data;
  },
};

// ========== PERSONNEL ==========
export const personnelApi = {
  getAll: async (): Promise<User[]> => {
    const response = await apiClient.get<User[]>('/personnel');
    return response.data;
  },

  create: async (data: { nom_complet: string; email: string; contact?: string; role: 'admin' | 'employe' }): Promise<ApiResponse<User>> => {
    const response = await apiClient.post<ApiResponse<User>>('/personnel', data);
    return response.data;
  },

  getDetails: async (id: number): Promise<User> => {
    const response = await apiClient.get<User>(`/personnel/${id}`);
    return response.data;
  },

  updatePermissions: async (id: number, permissions: string[]): Promise<ApiResponse<User>> => {
    const response = await apiClient.put<ApiResponse<User>>(`/personnel/${id}/permissions`, { permissions });
    return response.data;
  },

  update: async (id: number, data: Partial<User>): Promise<ApiResponse<User>> => {
    const response = await apiClient.put<ApiResponse<User>>(`/personnel/${id}`, data);
    return response.data;
  },
};

// ========== MENUS ==========
export interface Menu {
  id: number;
  nom: string;
  created_at?: string;
  updated_at?: string;
}

export const menusApi = {
  getAll: async (): Promise<Menu[]> => {
    const response = await apiClient.get<Menu[]>('/menus');
    return response.data;
  },

  create: async (data: Omit<Menu, 'id' | 'created_at' | 'updated_at'>): Promise<ApiResponse<Menu>> => {
    const response = await apiClient.post('/menus', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Menu>): Promise<ApiResponse<Menu>> => {
    const response = await apiClient.put(`/menus/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/menus/${id}`);
    return response.data;
  },
};

// ========== AUTORISATIONS ==========
export interface Autorisation {
  id: number;
  user_id: number;
  menu_id: number;
  peut_ajouter: boolean;
  peut_modifier: boolean;
  peut_supprimer: boolean;
  acces_menu: boolean;
  menu?: Menu;
  created_at?: string;
  updated_at?: string;
}

export interface AutorisationRequest {
  autorisations: Array<{
    menu_id: number;
    acces_menu: boolean;
    peut_ajouter: boolean;
    peut_modifier: boolean;
    peut_supprimer: boolean;
  }>;
}

export const autorisationsApi = {
  getByUserId: async (userId: number): Promise<Autorisation[]> => {
    const response = await apiClient.get<Autorisation[]>(`/autorisations/${userId}`);
    return response.data;
  },

  createOrUpdate: async (userId: number, data: AutorisationRequest): Promise<ApiResponse<void>> => {
    const response = await apiClient.post(`/autorisations/${userId}`, data);
    return response.data;
  },

  delete: async (userId: number): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/autorisations/${userId}`);
    return response.data;
  },
};

// ========== NOTIFICATIONS ==========
export interface Notification {
  id: string;
  title: string;
  message: string;
  permissions?: string[];
  read: boolean;
  date: string; // ISO string from backend
}

export const notificationsApi = {
  getAll: async (): Promise<{ notifications: Notification[], unread_count: number }> => {
    const response = await apiClient.get('/notifications');
    return response.data; // Expected { notifications: [], unread_count: 0 }
  },

  markAsRead: async (id: string): Promise<void> => {
    await apiClient.patch(`/notifications/${id}/read`);
  },

  markAllAsRead: async (): Promise<void> => {
    await apiClient.patch('/notifications/read-all');
  },
};


// ========== COMMISSIONS ==========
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

// ========== HISTORIQUE ==========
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

export default apiClient;

