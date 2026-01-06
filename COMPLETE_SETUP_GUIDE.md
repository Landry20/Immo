# Guide Complet de Configuration - Immoject

Ce guide vous explique comment configurer et faire fonctionner **TOUT** le système Immoject (Backend Laravel + Frontend Web + Application Mobile).

## 📋 Table des matières

1. [Prérequis](#prérequis)
2. [Configuration Backend Laravel](#configuration-backend-laravel)
3. [Configuration Frontend Web](#configuration-frontend-web)
4. [Configuration Application Mobile](#configuration-application-mobile)
5. [Vérification et Test](#vérification-et-test)

---

## Prérequis

- PHP 8.2+
- Composer
- Node.js 18+ et npm
- SQLite (ou MySQL/PostgreSQL)
- Expo CLI pour l'app mobile

---

## Configuration Backend Laravel

### 1. Installation

```bash
cd gestion-immobilier
composer install
```

### 2. Configuration de l'environnement

```bash
cp .env.example .env
php artisan key:generate
```

Ouvrez `.env` et configurez :

```env
APP_NAME="Immoject"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=sqlite
# DB_DATABASE=database/database.sqlite (déjà configuré)

SANCTUM_STATEFUL_DOMAINS=localhost,localhost:8080,127.0.0.1:8080
```

### 3. Base de données

```bash
# Créer le fichier SQLite si nécessaire
touch database/database.sqlite

# Exécuter toutes les migrations
php artisan migrate
```

### 4. Créer un utilisateur admin

```bash
php artisan tinker
```

Dans tinker :

```php
$admin = App\Models\User::create([
    'nom_complet' => 'Admin',
    'email' => 'admin@immoject.com',
    'password' => 'password123',
    'role' => 'admin',
    'statut' => true,
]);
```

### 5. Créer les menus de base

Dans tinker :

```php
$menus = ['proprietaire', 'logement', 'lokataire', 'prestation', 'devis'];
foreach ($menus as $nom) {
    App\Models\Menu::create(['nom' => $nom]);
}
```

### 6. Démarrer le serveur

```bash
php artisan serve
```

Le backend sera accessible sur `http://localhost:8000`

---

## Configuration Frontend Web

### 1. Installation

```bash
cd nestflow-app
npm install
```

### 2. Configuration

Créez un fichier `.env` :

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

### 3. Démarrer

```bash
npm run dev
```

Le frontend sera accessible sur `http://localhost:8080`

### 4. Connexion

- Email : `admin@immoject.com`
- Mot de passe : `password123`
- Rôle : Administrateur

---

## Configuration Application Mobile

### 1. Installation

```bash
cd immoject-mobile
npm install
```

### 2. Configuration API

Ouvrez `src/lib/api.ts` et modifiez `API_BASE_URL` :

**Android Emulator :**
```typescript
const API_BASE_URL = 'http://10.0.2.2:8000/api';
```

**iOS Simulator :**
```typescript
const API_BASE_URL = 'http://localhost:8000/api';
```

**Appareil physique :**
```typescript
const API_BASE_URL = 'http://VOTRE_IP_LOCALE:8000/api';
```

### 3. Démarrer

```bash
npm start
```

Puis appuyez sur `a` (Android) ou `i` (iOS).

---

## Vérification et Test

### ✅ Vérifier que tout fonctionne

1. **Backend Laravel** :
   - ✅ `http://localhost:8000/api/user` (avec token) retourne l'utilisateur
   - ✅ Les migrations sont exécutées
   - ✅ Un admin existe

2. **Frontend Web** :
   - ✅ Connexion fonctionne
   - ✅ Toutes les pages se chargent
   - ✅ Autorisations fonctionnent
   - ✅ Messages fonctionnent
   - ✅ Devis fonctionnent
   - ✅ Commissions fonctionnent
   - ✅ Historique fonctionne

3. **Application Mobile** :
   - ✅ Inscription client fonctionne
   - ✅ Connexion client fonctionne
   - ✅ Liste des logements s'affiche
   - ✅ Chat fonctionne

---

## 🎯 Fonctionnalités Disponibles

### Backend API

- ✅ Authentification (Clients, Admins, Employés)
- ✅ Gestion des propriétaires
- ✅ Gestion des logements
- ✅ Gestion des locataires
- ✅ Gestion des prestations
- ✅ Gestion des devis
- ✅ Gestion des commissions
- ✅ Gestion des utilisateurs
- ✅ Gestion des menus et autorisations
- ✅ Système de messages/chat
- ✅ Historique des actions

### Frontend Web (Admin/Employé)

- ✅ Dashboard
- ✅ Gestion des logements
- ✅ Gestion des propriétaires
- ✅ Gestion des locataires
- ✅ Gestion des devis
- ✅ Gestion des paiements
- ✅ Gestion des commissions
- ✅ Gestion des commandes/messages
- ✅ Gestion des prestations
- ✅ Gestion du personnel
- ✅ Gestion des autorisations
- ✅ Historique
- ✅ Profil

### Application Mobile (Client)

- ✅ Inscription
- ✅ Connexion
- ✅ Consultation des logements
- ✅ Détails d'un logement
- ✅ Chat avec le service client
- ✅ Profil

---

## 🔧 Dépannage

### Erreur "Table doesn't exist"

```bash
cd gestion-immobilier
php artisan migrate
```

### Erreur CORS

Vérifiez `bootstrap/app.php` et `config/sanctum.php`

### Erreur 401 (Non autorisé)

- Vérifiez que le token est bien stocké
- Vérifiez que le token est envoyé dans les headers
- Reconnectez-vous

### Erreur de connexion mobile

- Vérifiez l'URL de l'API dans `src/lib/api.ts`
- Pour Android : utilisez `10.0.2.2`
- Pour appareil physique : utilisez votre IP locale

---

## 📝 Notes Importantes

1. **Toutes les fonctionnalités sont connectées à l'API Laravel**
2. **L'authentification utilise Laravel Sanctum**
3. **Les autorisations sont gérées par menu**
4. **Le système de chat fonctionne entre mobile et web**
5. **L'historique enregistre toutes les actions importantes**

---

**Tout est prêt ! 🚀**
