# Guide d'Installation - Riad Immobilier

Ce guide vous accompagne dans l'installation complète de l'application Riad Immobilier (Frontend React + Backend Laravel).

---

## 📋 Prérequis

Avant de commencer, assurez-vous d'avoir installé :
- **PHP** >= 8.1
- **Composer** (gestionnaire de dépendances PHP)
- **Node.js** >= 18.x et **npm**
- **MySQL** ou **MariaDB**
- **Git**

---

## 🚀 Installation Backend (Laravel)

### 1. Cloner le projet
```bash
cd gestion-immobilier
```

### 2. Installer les dépendances PHP
```bash
composer install
```

### 3. Configurer l'environnement
Copiez le fichier `.env.example` en `.env` :
```bash
cp .env.example .env
```

Modifiez le fichier `.env` avec vos paramètres de base de données :
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=immobilier_db
DB_USERNAME=root
DB_PASSWORD=
```

### 4. Générer la clé d'application
```bash
php artisan key:generate
```

### 5. Importer la base de données
Un export SQL complet est disponible dans `gestion-immobilier/base_des_donnees/immobilier_db.sql`.

**Option A : Via ligne de commande**
```bash
mysql -u root -p immobilier_db < base_des_donnees/immobilier_db.sql
```

**Option B : Via phpMyAdmin**
1. Créez une base de données nommée `immobilier_db`
2. Importez le fichier `base_des_donnees/immobilier_db.sql`

### 6. Lancer le serveur de développement
```bash
php artisan serve
```
Le backend sera accessible sur `http://localhost:8000`

---

## 🎨 Installation Frontend (React)

### 1. Accéder au dossier frontend
```bash
cd riad-immobilier
```

### 2. Installer les dépendances Node
```bash
npm install
```

### 3. Configurer l'API
Créez un fichier `.env` à la racine du frontend :
```env
VITE_API_URL=http://localhost:8000/api
```

### 4. Lancer le serveur de développement
```bash
npm run dev
```
Le frontend sera accessible sur `http://localhost:5173`

---

## 🔐 Accès Initial

### Super-Admin Système
Pour créer le premier super-administrateur, utilisez la route :
```bash
POST http://localhost:8000/api/system/setup-admin
```
Avec le corps JSON :
```json
{
  "nom_complet": "Votre Nom",
  "email": "admin@example.com",
  "password": "VotreMotDePasse"
}
```

### Connexion
- **Module Système** : `http://localhost:5173/system/login`
- **Module Agence** : `http://localhost:5173/login`

---

## 📧 Configuration Email (Optionnel)

Pour activer l'envoi d'emails (notifications, réinitialisation de mot de passe), configurez les paramètres SMTP dans le `.env` du backend :
```env
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=votre-email@gmail.com
MAIL_PASSWORD=votre-mot-de-passe-application
MAIL_FROM_ADDRESS=votre-email@gmail.com
MAIL_FROM_NAME="Riad Immobilier"
```

---

## 🛠️ Commandes Utiles

### Backend
- `php artisan migrate:fresh` : Réinitialiser la base de données
- `php artisan cache:clear` : Vider le cache
- `php artisan storage:link` : Créer le lien symbolique pour le stockage public

### Frontend
- `npm run build` : Compiler pour la production
- `npm run preview` : Prévisualiser la version de production

---

## 📞 Support

Pour toute question technique, consultez le fichier `README.md` à la racine du projet.

---

*Guide d'installation - Riad Immobilier © 2026*
