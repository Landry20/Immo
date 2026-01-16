# Documentation Technique et Fonctionnelle - Riad Immobilier & Gestion SaaS

Ce document détaille le fonctionnement global de la plateforme, divisé en trois parties principales : le module **Agence Immobilière**, le module **Administration Système (SaaS)**, et l'**API Backend**.

---

## 🏢 Partie 1 : Module Agence Immobilière

Ce module est destiné aux agences immobilières clientes. Il leur permet de gérer leur parc immobilier, leurs clients et leurs finances.

### 1. Fonctionnement Général
Chaque agence est isolée. Les données (biens, locataires, contrats) sont strictement cloisonnées grâce à l'identifiant unique de l'agence (`immobiliere_id`). Un administrateur d'agence ne voit que ses propres données.

### 2. Menus et Fonctionnalités

#### **Tableau de Bord (Dashboard)**
- Vue d'ensemble des statistiques : Nombre de biens, locataires, taux d'occupation.
- Raccourcis vers les actions fréquentes.

#### **Biens Immobiliers (Logements)**
- **Liste** : Affiche tous les biens gérés par l'agence.
- **Ajout/Modification** : Formulaire complet incluant photos, localisation (Ville/Commune), prix, et propriétaire associé.
- **Détails** : Vue fiche produit avec historique.

#### **Propriétaires**
- Gestion des bailleurs (personnes physiques ou morales).
- Coordonnées, pièces d'identité numérisées.
- Historique des biens possédés.

#### **Locataires**
- Gestion des dossiers locataires.
- Suivi du statut (Actif, En retard, Parti).

#### **Contrats de Location**
- Crée le lien entre un **Biens**, un **Locataire** et l'**Agence**.
- Gestion des dates (Entrée/Sortie), montant du loyer, caution.
- Génération automatique des quittances (PDF).

#### **Prestations & Finances**
- **Prestations** : Facturation de services annexes ou frais d'agence.
- **Commissions** : Calcul automatique des commissions sur les loyers encaissés.
- **Exports** : Rapports financiers PDF.

#### **Personnel de l'Agence**
- Gestion des employés de l'agence.
- Attribution des rôles et permissions (accès limités à certains menus).

---

## ⚙️ Partie 2 : Administration Système (SaaS)

Ce module est réservé aux **Super-Administrateurs** de la plateforme (Black Agence). Il permet de gérer les abonnements des agences et la maintenance globale.

### 1. Gestion des Agences (Immobilières)
- **Liste des Agences** : Vue globale de toutes les agences inscrites.
- **Ajout d'Agence** : Création d'un nouvel espace agence avec génération d'un administrateur par défaut.
- **Actions Critiques** :
    - **Avertissement** : Envoi d'emails formels en cas de non-paiement.
    - **Blocage** : Suspension de l'accès à une agence (Redirection vers page de maintenance).
    - **Suppression/Archivage** : Retrait définitif ou mise en sommeil.

### 2. Géographie et Statistiques
- Vue cartographique ou liste des villes/communes couvertes.
- Statistiques de répartition des agences par zone géographique (ex: Abidjan vs Yamoussoukro).

### 3. Gestion des Administrateurs Système
- Gestion des comptes super-admin ayant accès à ce panel.
- Sécurité et logs d'activité.

### 4. Configuration Globale
- Paramètres de l'application (Taux de commission par défaut, messages système, etc.).

---

## 🛠️ Partie 3 : Documentation Technique (Backend)

Le backend est une API REST développée avec **Laravel**.

### 1. Architecture
- **API Restful** : Communication via JSON.
- **Authentification** : Laravel Sanctum (Tokens).
- **Base de Données** : MySQL.

### 2. Authentification et Sécurité
Le fichier `routes/api.php` gère l'aiguillage des requêtes.
- **Middleware `auth:sanctum`** : Protège toutes les routes sensibles.
- **Middleware `immo_status`** : Vérifie si l'agence de l'utilisateur est active avant d'autoriser l'accès.
- **Scopes Globaux** : Les contrôleurs appliquent automatiquement des filtres `where('immobiliere_id', ...)` pour garantir l'isolation des données.

### 3. Structure de la Base de Données
*Un export SQL complet est disponible dans le dossier `backend/base_des_donnees/`.*

Tables principales :
- `users` : Utilisateurs (Admin système + Employés agence).
- `immobilieres` : Les agences clientes.
- `logements` : Les biens immobiliers.
- `locations` : Les contrats de bail.
- `paiements` : Historique des transactions.

### 4. Flux de Données
1. **Frontend (React)** envoie une requête (ex: `GET /api/logements`).
2. **Laravel (Router)** reçoit la requête, vérifie le Token.
3. **Controller (`LogementController`)** :
   - Récupère l'utilisateur connecté (`$request->user()`).
   - Identifie son agence (`immobiliere_id`).
   - Exécute la requête SQL filtrée (`SELECT * FROM logements WHERE immobiliere_id = X`).
4. **Réponse** : Retourne les données en JSON.

---

*Généré automatiquement par l'assistant IA - Janvier 2026*
