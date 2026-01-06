// Données fictives pour la démonstration du design

export const mockCompanies = [
  {
    id: "1",
    name: "Entreprise Demo 1",
    email: "demo1@example.com",
    is_active: true,
    created_at: "2024-01-15T10:00:00Z",
    modules_count: 2,
  },
  {
    id: "2",
    name: "Entreprise Demo 2",
    email: "demo2@example.com",
    is_active: true,
    created_at: "2024-02-20T10:00:00Z",
    modules_count: 1,
  },
  {
    id: "3",
    name: "Entreprise Bloquée",
    email: "bloquee@example.com",
    is_active: false,
    created_at: "2024-03-10T10:00:00Z",
    modules_count: 1,
  },
];

export const mockModules = [
  {
    id: "1",
    name: "Gestion Immobilière",
    slug: "gestion-immobiliere",
    description: "Gérez vos propriétés, locataires et paiements",
    monthly_price: 50000,
    is_active: true,
    expires_at: "2024-12-31T23:59:59Z",
  },
  {
    id: "2",
    name: "Gestion de Supermarché",
    slug: "gestion-supermarche",
    description: "Gérez vos caisses, inventaire et ventes",
    monthly_price: 75000,
    is_active: true,
    expires_at: "2024-11-30T23:59:59Z",
  },
  {
    id: "3",
    name: "Gestion Hôpital",
    slug: "gestion-hopital",
    description: "Gérez vos patients, consultations et pharmacie",
    monthly_price: 100000,
    is_active: true,
    expires_at: "2025-06-30T23:59:59Z",
  },
];

export const mockAdmin = {
  id: "1",
  name: "Admin Principal",
  email: "admin@cssblackdev.com",
};

export const mockCompany = {
  id: "1",
  name: "Entreprise Demo 1",
  email: "demo1@example.com",
  is_active: true,
};

// Fonctions mock pour simuler les appels API
export const mockApi = {
  delay: (ms = 500) => new Promise(resolve => setTimeout(resolve, ms)),
  
  companyLogin: async (email: string, password: string) => {
    await mockApi.delay();
    return {
      token: "mock-token-" + Date.now(),
      company: mockCompany,
    };
  },
  
  systemAdminLogin: async (email: string, password: string) => {
    await mockApi.delay();
    return {
      token: "mock-admin-token-" + Date.now(),
      admin: mockAdmin,
    };
  },
  
  getCompanies: async () => {
    await mockApi.delay();
    return { companies: mockCompanies };
  },
  
  getCompanyModules: async (companyId: string) => {
    await mockApi.delay();
    return { modules: mockModules };
  },
  
  createCompany: async (data: any) => {
    await mockApi.delay();
    return { 
      success: true,
      company: {
        id: Date.now().toString(),
        ...data,
        is_active: true,
        created_at: new Date().toISOString(),
      }
    };
  },
  
  toggleCompanyStatus: async (id: string) => {
    await mockApi.delay();
    return { success: true };
  },
};
