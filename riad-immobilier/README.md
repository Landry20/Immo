# Riad Immobilier - Gestion Immobilière & Portail Client

## 📌 Présentation du Projet
**Riad Immobilier** est une solution complète de gestion immobilière développée avec **React**, **Vite** et **Tailwind CSS**. Elle permet aux agences immobilières de gérer leur patrimoine, et aux clients (Propriétaires & Locataires) d'accéder à un portail dédié pour suivre leurs biens et contrats.

## 🚀 Fonctionnalités Récentes

### 🔐 Authentification & Sécurité
- **Système d'Auth Hybride** : Connexion unifiée pour les propriétaires et locataires (recherche intelligente dans les bases de données respectives).
- **Sécurité Sanctum** : Protection des routes API via Laravel Sanctum.

### 🏢 Portail Client (Propriétaires)
- **Tableau de Bord** : Vue d'ensemble du patrimoine, revenus encaissés et statistiques en temps réel.
- **Mes Biens** : Liste détaillée des logements possédés, avec statut (libre/occupé) et détails financiers.
- **Documents Officiels** : Accès et téléchargement des décomptes de gestion périodiques au format PDF.

### 🏠 Portail Client (Locataires)
- **Ma Location** : Détails complets du contrat de bail actuel, montant du loyer, caution et adresse du bien.
- **Mes Documents** : Historique des quittances de loyer téléchargeables en PDF.
- **Suivi de Solde** : Visualisation rapide du dernier paiement et du solde actuel.

### 📱 Optimisations Mobiles & PWA
- **Progressive Web App (PWA)** : Installation facile sur l'écran d'accueil avec bandeau d'incitation intelligent.
- **Responsive Design** : Interface entièrement repensée pour smartphones et tablettes.
- **UX Fluide** : Sidebar auto-fermante après clic sur mobile et bouton "Actualiser" rapide dans le header.

### 🛠 Améliorations Techniques (Backend & Frontend)
- **Mode Clair Haute Visibilité** : Correction des problèmes de contraste (texte noir forcé sur fond blanc).
- **Backend Robuste** : Correction des erreurs 500 liées aux jointures de tables et harmonisation des schémas de données (`locataire_id`).
- **Accessibilité** : Respect des standards WAI-ARIA (DialogTitles, Aria-labels).

## 🛠 Technologies utilisées
- **Frontend** : React 18, TypeScript, Vite, Tailwind CSS, Framer Motion.
- **Composants UI** : Shadcn/ui, Lucide React.
- **Backend (API)** : Laravel, Sanctum, DomPDF.
- **Theme** : Next-themes (Light/Dark mode).

## 💻 Installation Locale

```sh
# Clonez le dépôt
git clone <URL_DU_REPO>

# Installez les dépendances
npm install

# Lancez le serveur de développement
npm run dev
```

## 📖 Structure du Code (Frontend)
- `src/pages/client/` : Pages dédiées au portail client.
- `src/components/layouts/` : Layouts Client et Admin.
- `src/services/` : Intégrations API via Axios.
- `src/contexts/` : Gestion globale de l'authentification.

---
*Dernière mise à jour : Janvier 2026*
