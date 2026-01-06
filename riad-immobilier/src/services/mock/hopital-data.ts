// Données mock pour le compartiment Hôpital

export interface Patient {
  id: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  sexe: "M" | "F";
  adresse: string;
  telephone: string;
  antecedents: string;
  allergies: string;
  groupeSanguin: string;
  personneContact: string;
  telephoneContact: string;
  createdAt: string;
}

export interface Consultation {
  id: string;
  patientId: string;
  medecinId: string;
  date: string;
  symptomes: string;
  diagnostic: string;
  tension: string;
  temperature: string;
  poids: string;
  observations: string;
  ordonnance?: string[];
  analyses?: string[];
  status: "en cours" | "terminée" | "urgente";
}

export interface Medicament {
  id: string;
  nom: string;
  dosage: string;
  format: string;
  prix: number;
  quantite: number;
  expiration: string;
  fournisseur: string;
  categorie: string;
}

export interface Facture {
  id: string;
  patientId: string;
  date: string;
  type: "consultation" | "ordonnance" | "hospitalisation" | "service";
  montant: number;
  modePaiement: "espèces" | "carte" | "mobile money";
  status: "payée" | "en attente" | "annulée";
  items: {
    description: string;
    prix: number;
    quantite: number;
  }[];
}

export interface PersonnelHopital {
  id: string;
  nom: string;
  prenom: string;
  role: "admin" | "medecin" | "infirmier" | "pharmacien" | "caissier" | "secretaire";
  email: string;
  telephone: string;
  specialite?: string;
  actif: boolean;
}

export interface Hospitalisation {
  id: string;
  patientId: string;
  chambre: string;
  lit: string;
  dateEntree: string;
  dateSortie?: string;
  duree: number;
  suivi: string[];
  medicaments: string[];
  montantJournalier: number;
}

export interface Analyse {
  id: string;
  patientId: string;
  type: string;
  date: string;
  resultat?: string;
  status: "en attente" | "en cours" | "terminée";
  prix: number;
}

// Données mock
export const mockPatients: Patient[] = [
  {
    id: "P001",
    nom: "Kouassi",
    prenom: "Aya",
    dateNaissance: "1990-05-15",
    sexe: "F",
    adresse: "Cocody, Abidjan",
    telephone: "+225 07 00 00 01",
    antecedents: "Hypertension",
    allergies: "Pénicilline",
    groupeSanguin: "O+",
    personneContact: "Kouassi Jean",
    telephoneContact: "+225 07 00 00 02",
    createdAt: "2024-01-10"
  },
  {
    id: "P002",
    nom: "Diallo",
    prenom: "Mamadou",
    dateNaissance: "1985-08-22",
    sexe: "M",
    adresse: "Yopougon, Abidjan",
    telephone: "+225 07 00 00 03",
    antecedents: "Diabète type 2",
    allergies: "Aucune",
    groupeSanguin: "A+",
    personneContact: "Diallo Fatoumata",
    telephoneContact: "+225 07 00 00 04",
    createdAt: "2024-02-15"
  },
  {
    id: "P003",
    nom: "N'Guessan",
    prenom: "Marie",
    dateNaissance: "1995-12-03",
    sexe: "F",
    adresse: "Plateau, Abidjan",
    telephone: "+225 07 00 00 05",
    antecedents: "Aucun",
    allergies: "Aspirine",
    groupeSanguin: "B+",
    personneContact: "N'Guessan Paul",
    telephoneContact: "+225 07 00 00 06",
    createdAt: "2024-03-01"
  }
];

export const mockConsultations: Consultation[] = [
  {
    id: "C001",
    patientId: "P001",
    medecinId: "M001",
    date: "2024-11-20T09:00:00",
    symptomes: "Maux de tête, fatigue",
    diagnostic: "Migraine",
    tension: "14/9",
    temperature: "37.2",
    poids: "65",
    observations: "Repos recommandé",
    ordonnance: ["Paracétamol 500mg", "Ibuprofène 400mg"],
    status: "terminée"
  },
  {
    id: "C002",
    patientId: "P002",
    medecinId: "M001",
    date: "2024-11-20T10:30:00",
    symptomes: "Toux, fièvre",
    diagnostic: "Grippe",
    tension: "12/8",
    temperature: "38.5",
    poids: "78",
    observations: "Hydratation importante",
    ordonnance: ["Paracétamol 1g", "Sirop antitussif"],
    analyses: ["Test COVID-19"],
    status: "en cours"
  }
];

export const mockMedicaments: Medicament[] = [
  {
    id: "MED001",
    nom: "Paracétamol",
    dosage: "500mg",
    format: "Comprimé",
    prix: 500,
    quantite: 500,
    expiration: "2025-12-31",
    fournisseur: "Pharma CI",
    categorie: "Antalgique"
  },
  {
    id: "MED002",
    nom: "Ibuprofène",
    dosage: "400mg",
    format: "Comprimé",
    prix: 750,
    quantite: 300,
    expiration: "2025-06-30",
    fournisseur: "Pharma CI",
    categorie: "Anti-inflammatoire"
  },
  {
    id: "MED003",
    nom: "Amoxicilline",
    dosage: "1g",
    format: "Comprimé",
    prix: 1200,
    quantite: 50,
    expiration: "2025-03-31",
    fournisseur: "MediPlus",
    categorie: "Antibiotique"
  },
  {
    id: "MED004",
    nom: "Sirop antitussif",
    dosage: "100ml",
    format: "Sirop",
    prix: 2500,
    quantite: 80,
    expiration: "2025-09-30",
    fournisseur: "MediPlus",
    categorie: "Antitussif"
  }
];

export const mockFactures: Facture[] = [
  {
    id: "F001",
    patientId: "P001",
    date: "2024-11-20T09:30:00",
    type: "consultation",
    montant: 15000,
    modePaiement: "espèces",
    status: "payée",
    items: [
      { description: "Consultation générale", prix: 10000, quantite: 1 },
      { description: "Paracétamol 500mg", prix: 2500, quantite: 1 },
      { description: "Ibuprofène 400mg", prix: 2500, quantite: 1 }
    ]
  },
  {
    id: "F002",
    patientId: "P002",
    date: "2024-11-20T11:00:00",
    type: "consultation",
    montant: 22500,
    modePaiement: "mobile money",
    status: "payée",
    items: [
      { description: "Consultation générale", prix: 10000, quantite: 1 },
      { description: "Paracétamol 1g", prix: 5000, quantite: 1 },
      { description: "Sirop antitussif", prix: 2500, quantite: 1 },
      { description: "Test COVID-19", prix: 5000, quantite: 1 }
    ]
  }
];

export const mockPersonnel: PersonnelHopital[] = [
  {
    id: "M001",
    nom: "Dr Koné",
    prenom: "Ibrahim",
    role: "medecin",
    email: "medecin@hopital.com",
    telephone: "+225 07 11 11 11",
    specialite: "Médecine générale",
    actif: true
  },
  {
    id: "A001",
    nom: "Bamba",
    prenom: "Aminata",
    role: "admin",
    email: "admin@hopital.com",
    telephone: "+225 07 22 22 22",
    actif: true
  },
  {
    id: "PH001",
    nom: "Traoré",
    prenom: "Sekou",
    role: "pharmacien",
    email: "pharmacien@hopital.com",
    telephone: "+225 07 33 33 33",
    actif: true
  },
  {
    id: "C001",
    nom: "Yao",
    prenom: "Christine",
    role: "caissier",
    email: "caissier@hopital.com",
    telephone: "+225 07 44 44 44",
    actif: true
  }
];

export const mockHospitalisations: Hospitalisation[] = [
  {
    id: "H001",
    patientId: "P003",
    chambre: "101",
    lit: "A",
    dateEntree: "2024-11-18",
    duree: 3,
    suivi: ["Surveillance constante", "Perfusion"],
    medicaments: ["Paracétamol", "Antibiotique"],
    montantJournalier: 25000
  }
];

export const mockAnalyses: Analyse[] = [
  {
    id: "A001",
    patientId: "P002",
    type: "Test COVID-19",
    date: "2024-11-20",
    status: "en cours",
    prix: 5000
  },
  {
    id: "A002",
    patientId: "P001",
    type: "Glycémie",
    date: "2024-11-19",
    resultat: "Normal - 0.95 g/L",
    status: "terminée",
    prix: 3000
  }
];

// Fonctions utilitaires
export const getPatientById = (id: string) => 
  mockPatients.find(p => p.id === id);

export const getConsultationsByPatient = (patientId: string) =>
  mockConsultations.filter(c => c.patientId === patientId);

export const getFacturesByPatient = (patientId: string) =>
  mockFactures.filter(f => f.patientId === patientId);

export const getMedicamentEnRupture = () =>
  mockMedicaments.filter(m => m.quantite < 100);

export const getPersonnelActif = () =>
  mockPersonnel.filter(p => p.actif);
