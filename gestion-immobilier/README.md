# Documentation Backend - Riad Immobilier

Ce dossier contient l'API REST développée avec **Laravel**, servant de backend pour l'application React.

## 📁 Structure du Projet

- **`app/Http/Controllers/Api/`** : Contient tous les contrôleurs qui gèrent la logique métier.
    - `AgencyController.php` : Gestion du profil agence.
    - `LogementController.php` : Gestion des biens immobiliers.
    - `LocationController.php` : Gestion des baux.
    - `SystemController.php` : Administration globale (SaaS).
- **`routes/api.php`** : Définition de toutes les routes de l'API.
- **`base_des_donnees/`** : Dossier contenant l'export SQL de la base de données.

## 🔐 Authentification & Sécurité

L'authentification est gérée par **Laravel Sanctum**.

### Types d'Utilisateurs
1. **Super-Admin** : Accès au module `SYSTEM` uniquement.
2. **Admin Agence** : Accès complet aux données de SON agence.
3. **Employé** : Accès limité aux données de son agence, selon permissions.

### Isolation des Données (Multi-Tenancy)
L'application force une stricte séparation des données entre les agences.
Chaque requête de lecture ou d'écriture passe par un filtre automatique :
```php
// Exemple dans LogementController
Logement::where('immobiliere_id', $user->immobiliere_id)->get();
```
Cela garantit qu'aucune agence ne peut accéder aux données d'une autre.

## 📡 Points d'Entrée API (Endpoints)

Toutes les routes sont préfixées par `/api`. 
Consultez le fichier `routes/api.php` pour la liste exhaustive et les commentaires en français détaillant chaque route.

## 💾 Base de Données

Un export complet de la base de données (`immobilier_db.sql`) se trouve dans le dossier :
`base_des_donnees/`

## 🚀 Installation & Démarrage

1. Configurer le `.env` avec vos accès BDD.
2. Lancer les migrations (si nouvelle installation) : `php artisan migrate`
3. Démarrer le serveur : `php artisan serve`

---
*Document généré pour l'équipe technique Riad Immobilier.*
