-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : sam. 17 jan. 2026 à 03:19
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `immobilier_db`
--

-- --------------------------------------------------------

--
-- Structure de la table `autorisations`
--

CREATE TABLE `autorisations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `menu_id` bigint(20) UNSIGNED NOT NULL,
  `peut_ajouter` tinyint(1) NOT NULL DEFAULT 0,
  `peut_modifier` tinyint(1) NOT NULL DEFAULT 0,
  `peut_supprimer` tinyint(1) NOT NULL DEFAULT 0,
  `acces_menu` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `caisses`
--

CREATE TABLE `caisses` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nom` varchar(255) NOT NULL,
  `type` varchar(255) DEFAULT NULL,
  `solde` decimal(15,2) NOT NULL DEFAULT 0.00,
  `statut` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `clients`
--

CREATE TABLE `clients` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nom_complet` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `contact` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `client_type` enum('proprietaire','locataire') DEFAULT NULL,
  `proprietaire_id` bigint(20) UNSIGNED DEFAULT NULL,
  `lokataire_id` bigint(20) UNSIGNED DEFAULT NULL,
  `statut` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `clients`
--

INSERT INTO `clients` (`id`, `nom_complet`, `email`, `contact`, `password`, `client_type`, `proprietaire_id`, `lokataire_id`, `statut`, `created_at`, `updated_at`, `immobiliere_id`) VALUES
(1, 'jean dupont', 'nazalandry2004@gmail.com', '2345679876', '$2y$12$FJm2YThlpjGrQ/XtLocyhuWJVwhyOav72eZkKxRP0a/lLd13AjH.W', 'proprietaire', 1, NULL, 1, '2026-01-17 00:24:48', '2026-01-17 00:24:48', 2),
(2, 'dupont', 'loukoulandry2020@gmail.com', '0708772062', '$2y$12$o0USy/dEHKh3FsypOAKTc.Ad3vKYB0akOi5d1o4yXDai2hulB9GYC', 'locataire', NULL, 2, 1, '2026-01-17 00:42:39', '2026-01-17 00:42:39', 2);

-- --------------------------------------------------------

--
-- Structure de la table `commissions`
--

CREATE TABLE `commissions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `prestation_id` bigint(20) UNSIGNED NOT NULL,
  `montant_paiement` decimal(10,2) NOT NULL,
  `taux_commission` decimal(5,2) NOT NULL DEFAULT 10.00,
  `montant_commission` decimal(10,2) NOT NULL,
  `date_calcul` date NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `communes`
--

CREATE TABLE `communes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `ville_id` bigint(20) UNSIGNED NOT NULL,
  `nom` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `communes`
--

INSERT INTO `communes` (`id`, `ville_id`, `nom`, `created_at`, `updated_at`) VALUES
(1, 1, 'Cocody', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(2, 1, 'Yopougon', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(3, 1, 'Abobo', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(4, 1, 'Adjame', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(5, 1, 'Koumassi', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(6, 1, 'Marcory', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(7, 1, 'Port-Bouet', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(8, 1, 'Treichville', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(9, 1, 'Attécoubé', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(10, 1, 'Plateau', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(11, 1, 'Bingerville', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(12, 1, 'Songon', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(13, 2, 'Air France', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(14, 2, 'Kennedy', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(15, 2, 'Broukro', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(16, 2, 'Nimbo', '2026-01-16 17:34:28', '2026-01-16 17:34:28');

-- --------------------------------------------------------

--
-- Structure de la table `companies`
--

CREATE TABLE `companies` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nom` varchar(255) NOT NULL,
  `secteur` varchar(255) DEFAULT NULL,
  `contact` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `statut` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `devis`
--

CREATE TABLE `devis` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `logement_id` bigint(20) UNSIGNED DEFAULT NULL,
  `lokataire_id` bigint(20) UNSIGNED DEFAULT NULL,
  `description` text DEFAULT NULL,
  `montant_total` decimal(10,2) NOT NULL DEFAULT 0.00,
  `caution_deduite` decimal(15,2) NOT NULL DEFAULT 0.00,
  `solde_a_payer` decimal(15,2) NOT NULL DEFAULT 0.00,
  `montant_paye` decimal(10,2) NOT NULL DEFAULT 0.00,
  `date_devis` date NOT NULL,
  `statut` enum('en_attente','partiellement_paye','paye','rejete') NOT NULL DEFAULT 'en_attente',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `devis_items`
--

CREATE TABLE `devis_items` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `devis_id` bigint(20) UNSIGNED NOT NULL,
  `item` varchar(255) NOT NULL,
  `prix` decimal(10,2) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `etats_des_lieux`
--

CREATE TABLE `etats_des_lieux` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `location_id` bigint(20) UNSIGNED DEFAULT NULL,
  `logement_id` bigint(20) UNSIGNED NOT NULL,
  `lokataire_id` bigint(20) UNSIGNED NOT NULL,
  `type` enum('entree','sortie') NOT NULL,
  `date_constat` date NOT NULL,
  `commentaire` text DEFAULT NULL,
  `montant_total_reparation` decimal(15,2) NOT NULL DEFAULT 0.00,
  `caution_remboursee` tinyint(1) NOT NULL DEFAULT 0,
  `reste_a_payer` decimal(15,2) NOT NULL DEFAULT 0.00,
  `items` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`items`)),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `historique`
--

CREATE TABLE `historique` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `type` enum('paiement','devis','logement','locataire','proprietaire','prestation','commission') NOT NULL,
  `action` enum('cree','modifie','supprime','rejete','non_paye','paye','active','desactive') NOT NULL,
  `description` varchar(255) NOT NULL,
  `montant` decimal(10,2) DEFAULT NULL,
  `details` text DEFAULT NULL,
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`metadata`)),
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `historique`
--

INSERT INTO `historique` (`id`, `user_id`, `type`, `action`, `description`, `montant`, `details`, `metadata`, `created_at`, `updated_at`, `immobiliere_id`) VALUES
(1, 4, 'paiement', 'cree', 'Propriétaire créé: jean dupont', NULL, NULL, NULL, '2026-01-17 00:23:42', '2026-01-17 00:23:42', 2);

-- --------------------------------------------------------

--
-- Structure de la table `hospitals`
--

CREATE TABLE `hospitals` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nom` varchar(255) NOT NULL,
  `adresse` varchar(255) DEFAULT NULL,
  `contact` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `statut` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `immobilieres`
--

CREATE TABLE `immobilieres` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nom` varchar(255) NOT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `contact` varchar(255) DEFAULT NULL,
  `statut` enum('actif','blocké') NOT NULL DEFAULT 'actif',
  `is_sold` tinyint(1) NOT NULL DEFAULT 0,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `ville_id` bigint(20) UNSIGNED DEFAULT NULL,
  `commune_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `immobilieres`
--

INSERT INTO `immobilieres` (`id`, `nom`, `logo`, `email`, `contact`, `statut`, `is_sold`, `expires_at`, `created_at`, `updated_at`, `ville_id`, `commune_id`) VALUES
(2, 'SALAM-imo', NULL, 'SALAM-imo@gmail.com', '9347594904', 'actif', 0, NULL, '2026-01-16 21:38:00', '2026-01-16 21:38:00', 1, 1);

-- --------------------------------------------------------

--
-- Structure de la table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `locations`
--

CREATE TABLE `locations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `logement_id` bigint(20) UNSIGNED NOT NULL,
  `locataire_id` bigint(20) UNSIGNED NOT NULL,
  `date_debut` date NOT NULL,
  `date_fin` date DEFAULT NULL,
  `montant_loyer` int(11) NOT NULL,
  `caution_versee` int(11) DEFAULT NULL,
  `statut` enum('actif','termine','resilie') NOT NULL DEFAULT 'actif',
  `suspended_at` timestamp NULL DEFAULT NULL,
  `reactivated_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `logements`
--

CREATE TABLE `logements` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `proprietaire_id` bigint(20) UNSIGNED NOT NULL,
  `titre` varchar(255) NOT NULL,
  `ville` varchar(255) NOT NULL,
  `commune` varchar(255) DEFAULT NULL,
  `adresse` varchar(255) DEFAULT NULL,
  `type_maison` varchar(255) NOT NULL,
  `categorie` enum('vente','location') NOT NULL,
  `prix` decimal(12,2) NOT NULL,
  `mois_caution` int(11) DEFAULT NULL,
  `mois_avance` int(11) DEFAULT NULL,
  `superficie` varchar(255) DEFAULT NULL,
  `nombre_pieces` int(11) NOT NULL DEFAULT 1,
  `nombre_douches` int(11) DEFAULT NULL,
  `nombre_cuisines` int(11) DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `video` varchar(255) DEFAULT NULL,
  `statut` varchar(255) NOT NULL DEFAULT 'libre',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `lokataires`
--

CREATE TABLE `lokataires` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nom_complet` varchar(255) NOT NULL,
  `numero` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `carte_identite` varchar(255) NOT NULL,
  `numero_piece` varchar(255) NOT NULL,
  `photo` varchar(255) DEFAULT NULL,
  `profession` varchar(255) DEFAULT NULL,
  `statut` varchar(255) NOT NULL DEFAULT 'prêt',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `lokataires`
--

INSERT INTO `lokataires` (`id`, `nom_complet`, `numero`, `email`, `carte_identite`, `numero_piece`, `photo`, `profession`, `statut`, `created_at`, `updated_at`, `immobiliere_id`) VALUES
(2, 'dupont', '0708772062', 'loukoulandry2020@gmail.com', 'CNI', 'CI3234456', NULL, NULL, 'prêt', '2026-01-17 00:42:26', '2026-01-17 00:42:26', 2);

-- --------------------------------------------------------

--
-- Structure de la table `menus`
--

CREATE TABLE `menus` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nom` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `messages`
--

CREATE TABLE `messages` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `client_id` bigint(20) UNSIGNED DEFAULT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `logement_id` bigint(20) UNSIGNED DEFAULT NULL,
  `message` text NOT NULL,
  `sender_type` enum('client','admin','employe') NOT NULL DEFAULT 'client',
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2025_01_01_000000_create_messages_table', 2),
(5, '2025_10_25_222206_create_personal_access_tokens_table', 3),
(6, '2025_10_25_222445_create_clients_table', 3),
(7, '2025_10_30_215733_create_proprietaires_table', 3),
(8, '2025_10_30_224650_create_logements_table', 3),
(9, '2025_10_30_225414_create_lokataires_table', 3),
(10, '2025_10_31_202140_create_prestations_table', 3),
(11, '2025_10_31_203749_create_menus_table', 3),
(12, '2025_10_31_203955_create_autorisations_table', 3),
(13, '2025_11_29_114656_create_caisses_table', 3),
(14, '2025_11_29_114656_create_companies_table', 3),
(15, '2025_11_29_114656_create_hospitals_table', 3),
(16, '2026_01_04_183744_create_streams_table', 3),
(17, '2026_01_04_224046_add_mois_caution_to_logements_table', 3),
(18, '2026_01_05_000000_create_locations_table', 3),
(19, '2026_01_05_004900_add_mois_avance_to_logements_table', 3),
(20, '2026_01_05_012051_add_suspension_dates_to_locations_table', 3),
(21, '2026_01_05_013754_add_details_to_logements_table', 3),
(22, '2026_01_05_015200_create_villes_table', 3),
(23, '2026_01_05_015201_create_communes_table', 3),
(24, '2026_01_05_024500_add_caution_fields_to_devis_table', 3),
(25, '2026_01_05_215645_add_fields_to_prestations_table', 3),
(26, '2026_01_06_132509_update_proprietaires_and_logements_tables', 3),
(27, '2026_01_06_140913_create_etats_des_lieux_table', 3),
(28, '2026_01_06_142401_add_details_to_etats_des_lieux_table', 3),
(29, '2026_01_06_151055_add_commission_and_taxes_to_prestations_table', 3),
(30, '2026_01_06_162410_add_permissions_and_visible_password_to_users_table', 3),
(31, '2026_01_06_223000_create_notifications_table', 3),
(32, '2026_01_07_000000_create_messages_table', 3),
(33, '2026_01_07_000001_create_devis_table', 4),
(34, '2026_01_07_000002_create_devis_items_table', 4),
(35, '2026_01_07_000003_create_commissions_table', 4),
(36, '2026_01_07_000004_create_historique_table', 4),
(37, '2026_01_15_230120_create_immobilieres_table', 5),
(38, '2026_01_15_230146_add_immobiliere_id_to_all_tables', 5),
(39, '2026_01_15_230503_add_immobiliere_id_to_clients_table', 6),
(40, '2026_01_16_180411_add_location_to_immobilieres_table', 7),
(41, '2026_01_17_010000_update_clients_table_for_portal', 8),
(42, '2026_01_17_003154_create_system_supports_table', 9),
(43, '2026_01_17_022000_add_email_to_proprietaires_table', 10);

-- --------------------------------------------------------

--
-- Structure de la table `notifications`
--

CREATE TABLE `notifications` (
  `id` char(36) NOT NULL,
  `type` varchar(255) NOT NULL,
  `notifiable_type` varchar(255) NOT NULL,
  `notifiable_id` bigint(20) UNSIGNED NOT NULL,
  `data` text NOT NULL,
  `read_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` text NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `personal_access_tokens`
--

INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(2, 'App\\Models\\User', 3, 'user-token', '0a52337c377ec5df1f37c8375ca5cbd5c2eba680ed39537cf7195c2adb66d858', '[\"*\"]', '2026-01-17 00:46:48', NULL, '2026-01-15 23:36:16', '2026-01-17 00:46:48'),
(3, 'App\\Models\\User', 4, 'user-token', '6b737177fc9afd05a3fd828d3c4735ebe60da4681b7cb7cbc486551757785faf', '[\"*\"]', '2026-01-17 00:42:27', NULL, '2026-01-16 22:09:48', '2026-01-17 00:42:27'),
(4, 'App\\Models\\Client', 1, 'client-token', '3c7339363a533c5e8536a6747bce259d6c8d726db94f9cce72f3f0809a323654', '[\"*\"]', '2026-01-17 00:38:25', NULL, '2026-01-17 00:24:48', '2026-01-17 00:38:25'),
(5, 'App\\Models\\Client', 2, 'client-token', 'a64d87727763468715747e812d302c5b69226164fa12d7633783b8ab2e1bd450', '[\"*\"]', '2026-01-17 01:18:06', NULL, '2026-01-17 00:42:39', '2026-01-17 01:18:06');

-- --------------------------------------------------------

--
-- Structure de la table `prestations`
--

CREATE TABLE `prestations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `proprietaire_id` bigint(20) UNSIGNED NOT NULL,
  `logement_id` bigint(20) UNSIGNED NOT NULL,
  `lokataire_id` bigint(20) UNSIGNED NOT NULL,
  `libelle_prestation` varchar(255) DEFAULT NULL,
  `prestataire` varchar(255) DEFAULT NULL,
  `montant` decimal(12,2) NOT NULL,
  `date_entree` date NOT NULL,
  `statut` enum('actif','en_attente') NOT NULL DEFAULT 'en_attente',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `proprietaires`
--

CREATE TABLE `proprietaires` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nom_complet` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `contact` varchar(255) NOT NULL,
  `ville` varchar(255) DEFAULT NULL,
  `commune` varchar(255) DEFAULT NULL,
  `type_piece` varchar(255) DEFAULT NULL,
  `photo_piece_recto` varchar(255) DEFAULT NULL,
  `photo_piece_verso` varchar(255) DEFAULT NULL,
  `numero_piece_identite` varchar(255) NOT NULL,
  `statut` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `proprietaires`
--

INSERT INTO `proprietaires` (`id`, `nom_complet`, `email`, `contact`, `ville`, `commune`, `type_piece`, `photo_piece_recto`, `photo_piece_verso`, `numero_piece_identite`, `statut`, `created_at`, `updated_at`, `immobiliere_id`) VALUES
(1, 'jean dupont', 'nazalandry2004@gmail.com', '2345679876', NULL, NULL, NULL, NULL, NULL, 'CI243544565', 1, '2026-01-17 00:23:42', '2026-01-17 00:23:42', 2);

-- --------------------------------------------------------

--
-- Structure de la table `streams`
--

CREATE TABLE `streams` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `stream_url` varchar(255) DEFAULT NULL,
  `is_live` tinyint(1) NOT NULL DEFAULT 0,
  `viewer_count` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `system_supports`
--

CREATE TABLE `system_supports` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `contact` varchar(255) DEFAULT NULL,
  `message` text NOT NULL,
  `type` enum('bug','connexion','autre') NOT NULL DEFAULT 'bug',
  `statut` enum('nouveau','en_cours','resolu') NOT NULL DEFAULT 'nouveau',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nom_complet` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `contact` varchar(255) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `visible_password` varchar(255) DEFAULT NULL,
  `role` enum('admin','employe') NOT NULL DEFAULT 'employe',
  `permissions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`permissions`)),
  `statut` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `immobiliere_id` bigint(20) UNSIGNED DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `nom_complet`, `email`, `contact`, `password`, `visible_password`, `role`, `permissions`, `statut`, `created_at`, `updated_at`, `immobiliere_id`) VALUES
(3, 'super_admin', 'systemimo@email.com', NULL, '$2y$12$tG1G1BHJ10uTAQd2ZMOoy.TpqOm3LrD0neTNLTzwfFjz3wEqdwe42', 'password', 'admin', NULL, 1, '2026-01-15 23:35:23', '2026-01-15 23:35:23', NULL),
(4, 'Administrateur SALAM-imo', 'pcsloukou@gmail.com', NULL, '$2y$12$Fa82uRXThlx160l24/1uBuntlw7EGHHgzopLxBRGWqBkhL.KQhRzO', 'XtmhsgaRG3', 'admin', NULL, 1, '2026-01-16 22:07:54', '2026-01-16 22:07:54', 2);

-- --------------------------------------------------------

--
-- Structure de la table `villes`
--

CREATE TABLE `villes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nom` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `villes`
--

INSERT INTO `villes` (`id`, `nom`, `created_at`, `updated_at`) VALUES
(1, 'Abidjan', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(2, 'Bouaké', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(3, 'Yamoussoukro', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(4, 'San-Pédro', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(5, 'Daloa', '2026-01-16 17:34:28', '2026-01-16 17:34:28'),
(6, 'Korhogo', '2026-01-16 17:34:28', '2026-01-16 17:34:28');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `autorisations`
--
ALTER TABLE `autorisations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `autorisations_user_id_foreign` (`user_id`),
  ADD KEY `autorisations_menu_id_foreign` (`menu_id`),
  ADD KEY `autorisations_immobiliere_id_foreign` (`immobiliere_id`);

--
-- Index pour la table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`);

--
-- Index pour la table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`);

--
-- Index pour la table `caisses`
--
ALTER TABLE `caisses`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `clients`
--
ALTER TABLE `clients`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `clients_email_unique` (`email`),
  ADD UNIQUE KEY `clients_contact_unique` (`contact`),
  ADD KEY `clients_immobiliere_id_foreign` (`immobiliere_id`),
  ADD KEY `clients_proprietaire_id_foreign` (`proprietaire_id`),
  ADD KEY `clients_lokataire_id_foreign` (`lokataire_id`);

--
-- Index pour la table `commissions`
--
ALTER TABLE `commissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `commissions_prestation_id_foreign` (`prestation_id`),
  ADD KEY `commissions_immobiliere_id_foreign` (`immobiliere_id`);

--
-- Index pour la table `communes`
--
ALTER TABLE `communes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `communes_ville_id_nom_unique` (`ville_id`,`nom`);

--
-- Index pour la table `companies`
--
ALTER TABLE `companies`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `devis`
--
ALTER TABLE `devis`
  ADD PRIMARY KEY (`id`),
  ADD KEY `devis_immobiliere_id_foreign` (`immobiliere_id`);

--
-- Index pour la table `devis_items`
--
ALTER TABLE `devis_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `devis_items_devis_id_foreign` (`devis_id`);

--
-- Index pour la table `etats_des_lieux`
--
ALTER TABLE `etats_des_lieux`
  ADD PRIMARY KEY (`id`),
  ADD KEY `etats_des_lieux_location_id_foreign` (`location_id`),
  ADD KEY `etats_des_lieux_logement_id_foreign` (`logement_id`),
  ADD KEY `etats_des_lieux_lokataire_id_foreign` (`lokataire_id`),
  ADD KEY `etats_des_lieux_immobiliere_id_foreign` (`immobiliere_id`);

--
-- Index pour la table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Index pour la table `historique`
--
ALTER TABLE `historique`
  ADD PRIMARY KEY (`id`),
  ADD KEY `historique_user_id_foreign` (`user_id`),
  ADD KEY `historique_immobiliere_id_foreign` (`immobiliere_id`);

--
-- Index pour la table `hospitals`
--
ALTER TABLE `hospitals`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `immobilieres`
--
ALTER TABLE `immobilieres`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `immobilieres_email_unique` (`email`),
  ADD KEY `immobilieres_ville_id_foreign` (`ville_id`),
  ADD KEY `immobilieres_commune_id_foreign` (`commune_id`);

--
-- Index pour la table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Index pour la table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `locations`
--
ALTER TABLE `locations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `locations_logement_id_foreign` (`logement_id`),
  ADD KEY `locations_locataire_id_foreign` (`locataire_id`),
  ADD KEY `locations_immobiliere_id_foreign` (`immobiliere_id`);

--
-- Index pour la table `logements`
--
ALTER TABLE `logements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `logements_proprietaire_id_foreign` (`proprietaire_id`),
  ADD KEY `logements_immobiliere_id_foreign` (`immobiliere_id`);

--
-- Index pour la table `lokataires`
--
ALTER TABLE `lokataires`
  ADD PRIMARY KEY (`id`),
  ADD KEY `lokataires_immobiliere_id_foreign` (`immobiliere_id`);

--
-- Index pour la table `menus`
--
ALTER TABLE `menus`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `menus_nom_unique` (`nom`);

--
-- Index pour la table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `messages_immobiliere_id_foreign` (`immobiliere_id`);

--
-- Index pour la table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `notifications_notifiable_type_notifiable_id_index` (`notifiable_type`,`notifiable_id`),
  ADD KEY `notifications_immobiliere_id_foreign` (`immobiliere_id`);

--
-- Index pour la table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  ADD KEY `personal_access_tokens_expires_at_index` (`expires_at`);

--
-- Index pour la table `prestations`
--
ALTER TABLE `prestations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `prestations_proprietaire_id_foreign` (`proprietaire_id`),
  ADD KEY `prestations_logement_id_foreign` (`logement_id`),
  ADD KEY `prestations_lokataire_id_foreign` (`lokataire_id`),
  ADD KEY `prestations_immobiliere_id_foreign` (`immobiliere_id`);

--
-- Index pour la table `proprietaires`
--
ALTER TABLE `proprietaires`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `proprietaires_contact_unique` (`contact`),
  ADD UNIQUE KEY `proprietaires_numero_piece_identite_unique` (`numero_piece_identite`),
  ADD KEY `proprietaires_immobiliere_id_foreign` (`immobiliere_id`);

--
-- Index pour la table `streams`
--
ALTER TABLE `streams`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `system_supports`
--
ALTER TABLE `system_supports`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`),
  ADD KEY `users_immobiliere_id_foreign` (`immobiliere_id`);

--
-- Index pour la table `villes`
--
ALTER TABLE `villes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `villes_nom_unique` (`nom`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `autorisations`
--
ALTER TABLE `autorisations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `caisses`
--
ALTER TABLE `caisses`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `clients`
--
ALTER TABLE `clients`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `commissions`
--
ALTER TABLE `commissions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `communes`
--
ALTER TABLE `communes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT pour la table `companies`
--
ALTER TABLE `companies`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `devis`
--
ALTER TABLE `devis`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `devis_items`
--
ALTER TABLE `devis_items`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `etats_des_lieux`
--
ALTER TABLE `etats_des_lieux`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `historique`
--
ALTER TABLE `historique`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `hospitals`
--
ALTER TABLE `hospitals`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `immobilieres`
--
ALTER TABLE `immobilieres`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `locations`
--
ALTER TABLE `locations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `logements`
--
ALTER TABLE `logements`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `lokataires`
--
ALTER TABLE `lokataires`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `menus`
--
ALTER TABLE `menus`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT pour la table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `prestations`
--
ALTER TABLE `prestations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `proprietaires`
--
ALTER TABLE `proprietaires`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `streams`
--
ALTER TABLE `streams`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `system_supports`
--
ALTER TABLE `system_supports`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `villes`
--
ALTER TABLE `villes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `autorisations`
--
ALTER TABLE `autorisations`
  ADD CONSTRAINT `autorisations_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `autorisations_menu_id_foreign` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `autorisations_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `clients`
--
ALTER TABLE `clients`
  ADD CONSTRAINT `clients_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `clients_lokataire_id_foreign` FOREIGN KEY (`lokataire_id`) REFERENCES `lokataires` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `clients_proprietaire_id_foreign` FOREIGN KEY (`proprietaire_id`) REFERENCES `proprietaires` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `commissions`
--
ALTER TABLE `commissions`
  ADD CONSTRAINT `commissions_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `commissions_prestation_id_foreign` FOREIGN KEY (`prestation_id`) REFERENCES `prestations` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `communes`
--
ALTER TABLE `communes`
  ADD CONSTRAINT `communes_ville_id_foreign` FOREIGN KEY (`ville_id`) REFERENCES `villes` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `devis`
--
ALTER TABLE `devis`
  ADD CONSTRAINT `devis_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `devis_items`
--
ALTER TABLE `devis_items`
  ADD CONSTRAINT `devis_items_devis_id_foreign` FOREIGN KEY (`devis_id`) REFERENCES `devis` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `etats_des_lieux`
--
ALTER TABLE `etats_des_lieux`
  ADD CONSTRAINT `etats_des_lieux_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `etats_des_lieux_location_id_foreign` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `etats_des_lieux_logement_id_foreign` FOREIGN KEY (`logement_id`) REFERENCES `logements` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `etats_des_lieux_lokataire_id_foreign` FOREIGN KEY (`lokataire_id`) REFERENCES `lokataires` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `historique`
--
ALTER TABLE `historique`
  ADD CONSTRAINT `historique_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `historique_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Contraintes pour la table `immobilieres`
--
ALTER TABLE `immobilieres`
  ADD CONSTRAINT `immobilieres_commune_id_foreign` FOREIGN KEY (`commune_id`) REFERENCES `communes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `immobilieres_ville_id_foreign` FOREIGN KEY (`ville_id`) REFERENCES `villes` (`id`) ON DELETE SET NULL;

--
-- Contraintes pour la table `locations`
--
ALTER TABLE `locations`
  ADD CONSTRAINT `locations_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `locations_locataire_id_foreign` FOREIGN KEY (`locataire_id`) REFERENCES `lokataires` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `locations_logement_id_foreign` FOREIGN KEY (`logement_id`) REFERENCES `logements` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `logements`
--
ALTER TABLE `logements`
  ADD CONSTRAINT `logements_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `logements_proprietaire_id_foreign` FOREIGN KEY (`proprietaire_id`) REFERENCES `proprietaires` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `lokataires`
--
ALTER TABLE `lokataires`
  ADD CONSTRAINT `lokataires_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `messages_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `prestations`
--
ALTER TABLE `prestations`
  ADD CONSTRAINT `prestations_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `prestations_logement_id_foreign` FOREIGN KEY (`logement_id`) REFERENCES `logements` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `prestations_lokataire_id_foreign` FOREIGN KEY (`lokataire_id`) REFERENCES `lokataires` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `prestations_proprietaire_id_foreign` FOREIGN KEY (`proprietaire_id`) REFERENCES `proprietaires` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `proprietaires`
--
ALTER TABLE `proprietaires`
  ADD CONSTRAINT `proprietaires_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_immobiliere_id_foreign` FOREIGN KEY (`immobiliere_id`) REFERENCES `immobilieres` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
