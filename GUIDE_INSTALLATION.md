# Guide Complet d'Installation et de Lancement

Ce guide vous explique comment installer et lancer le projet **Riad Immobilier** (Frontend React) et **Gestion Immobilier** (Backend Laravel).

---

## 1. Prérequis

Assurez-vous d'avoir installé les outils suivants :
- **PHP** (>= 8.2)
- **Composer**
- **Node.js** & **npm**
- **MySQL** ou **SQLite**

---

## 2. Configuration du Backend (Laravel)

Le backend se trouve dans le dossier `gestion-immobilier`.

1. **Installation des dépendances :**
   ```bash
   cd gestion-immobilier
   composer install
   ```

2. **Configuration du fichier .env :**
   Copiez le fichier d'exemple et configurez vos accès à la base de données.
   ```bash
   cp .env.example .env
   ```

3. **Génération de la clé d'application :**
   ```bash
   php artisan key:generate
   ```

4. **Migration et Seed (Base de données) :**
   ```bash
   php artisan migrate --seed
   ```

5. **Lancement du serveur Backend :**
   ```bash
   php artisan serve
   ```

---

## 3. Configuration du Frontend (React + Vite)

Le frontend se trouve dans le dossier `riad-immobilier`.

1. **Installation des dépendances :**
   ```bash
   cd riad-immobilier
   npm install
   ```

2. **Configuration du fichier .env :**
   Assurez-vous que l'URL de l'API pointe vers votre backend Laravel.
   ```env
   VITE_LARAVEL_API_URL=http://localhost:8000/api
   ```

3. **Lancement du serveur Frontend :**
   ```bash
   npm run dev
   ```

---

## 4. Configuration des WebSockets (Reverb)

Le projet utilise **Laravel Reverb** pour les fonctionnalités en temps réel.

1. **Installation de Reverb (si non fait) :**
   ```bash
   php artisan reverb:install
   ```

2. **Lancement du serveur de WebSockets :**
   ```bash
   php artisan reverb:start
   ```

3. **Configuration dans le Frontend :**
   Le frontend utilise `Laravel Echo` et `Pusher JS`. La configuration se trouve généralement dans `src/lib/echo.ts` ou dans le point d'entrée de l'application.

---

## 5. Résumé du Lancement

Pour que tout fonctionne, vous devez avoir trois terminaux ouverts :

1. **Backend :** `php artisan serve`
2. **WebSockets :** `php artisan reverb:start`
3. **Frontend :** `npm run dev`

---

## Guide des Commentaires
Le code a été entièrement commenté en français pour faciliter la compréhension des fonctionnalités de base de données (Backend) et de l'interface (Frontend).
