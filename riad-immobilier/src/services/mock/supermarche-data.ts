// Données mock pour le compartiment supermarché

export interface Product {
  id: string;
  name: string;
  barcode: string;
  price: number;
  category: string;
  stock: number;
  tax: number;
  image?: string;
  promo?: {
    type: 'percentage' | 'fixed';
    value: number;
  };
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Cashier {
  id: string;
  name: string;
  username: string;
  role: 'caissier' | 'superviseur' | 'admin';
  is_active: boolean;
  total_sales: number;
  created_at: string;
}

export interface Transaction {
  id: string;
  ticket_number: string;
  cashier_id: string;
  cashier_name: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  payment_method: 'especes' | 'carte' | 'mobile' | 'autre';
  amount_paid: number;
  change: number;
  created_at: string;
  status: 'completed' | 'cancelled' | 'pending';
}

export const mockProducts: Product[] = [
  {
    id: "1",
    name: "Pain",
    barcode: "1234567890123",
    price: 500,
    category: "Boulangerie",
    stock: 50,
    tax: 18,
  },
  {
    id: "2",
    name: "Lait",
    barcode: "2234567890123",
    price: 1000,
    category: "Produits laitiers",
    stock: 30,
    tax: 18,
  },
  {
    id: "3",
    name: "Eau minérale",
    barcode: "3234567890123",
    price: 300,
    category: "Boissons",
    stock: 100,
    tax: 18,
  },
  {
    id: "4",
    name: "Riz (1kg)",
    barcode: "4234567890123",
    price: 2500,
    category: "Épicerie",
    stock: 40,
    tax: 18,
    promo: {
      type: 'percentage',
      value: 10,
    }
  },
  {
    id: "5",
    name: "Huile (1L)",
    barcode: "5234567890123",
    price: 3000,
    category: "Épicerie",
    stock: 25,
    tax: 18,
  },
];

export const mockCashiers: Cashier[] = [
  {
    id: "1",
    name: "Admin Supermarché",
    username: "admin",
    role: "admin",
    is_active: true,
    total_sales: 0,
    created_at: "2024-01-01T10:00:00Z",
  },
  {
    id: "2",
    name: "Jean Kouassi",
    username: "superviseur",
    role: "superviseur",
    is_active: true,
    total_sales: 500000,
    created_at: "2024-01-10T10:00:00Z",
  },
  {
    id: "3",
    name: "Marie Koffi",
    username: "caissier",
    role: "caissier",
    is_active: true,
    total_sales: 250000,
    created_at: "2024-01-15T10:00:00Z",
  },
  {
    id: "4",
    name: "Aya Touré",
    username: "aya.t",
    role: "caissier",
    is_active: false,
    total_sales: 150000,
    created_at: "2024-02-01T10:00:00Z",
  },
];

export const mockTransactions: Transaction[] = [
  {
    id: "1",
    ticket_number: "T20240315001",
    cashier_id: "1",
    cashier_name: "Marie Koffi",
    items: [
      { ...mockProducts[0], quantity: 2 },
      { ...mockProducts[1], quantity: 1 },
    ],
    subtotal: 2000,
    tax: 360,
    total: 2360,
    payment_method: "especes",
    amount_paid: 3000,
    change: 640,
    created_at: "2024-03-15T10:30:00Z",
    status: "completed",
  },
  {
    id: "2",
    ticket_number: "T20240315002",
    cashier_id: "1",
    cashier_name: "Marie Koffi",
    items: [
      { ...mockProducts[3], quantity: 1 },
      { ...mockProducts[4], quantity: 1 },
    ],
    subtotal: 5500,
    tax: 990,
    total: 6490,
    payment_method: "carte",
    amount_paid: 6490,
    change: 0,
    created_at: "2024-03-15T11:15:00Z",
    status: "completed",
  },
];

export const mockSupermarcheApi = {
  delay: (ms = 500) => new Promise(resolve => setTimeout(resolve, ms)),
  
  login: async (username: string, password: string) => {
    await mockSupermarcheApi.delay();
    const cashier = mockCashiers.find(c => c.username === username);
    return {
      token: "mock-token-" + Date.now(),
      user: cashier || mockCashiers[0],
    };
  },
  
  getProducts: async () => {
    await mockSupermarcheApi.delay();
    return { products: mockProducts };
  },
  
  getCashiers: async () => {
    await mockSupermarcheApi.delay();
    return { cashiers: mockCashiers };
  },
  
  getTransactions: async () => {
    await mockSupermarcheApi.delay();
    return { transactions: mockTransactions };
  },
  
  createTransaction: async (data: any) => {
    await mockSupermarcheApi.delay();
    return {
      success: true,
      transaction: {
        id: Date.now().toString(),
        ticket_number: `T${new Date().toISOString().split('T')[0].replace(/-/g, '')}${mockTransactions.length + 1}`,
        ...data,
        created_at: new Date().toISOString(),
        status: "completed",
      }
    };
  },
};
