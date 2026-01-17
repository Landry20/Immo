<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Broadcast;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProprietaireController;
use App\Http\Controllers\Api\LogementController;
use App\Http\Controllers\Api\LokataireController;
use App\Http\Controllers\Api\PrestationController;
use App\Http\Controllers\Api\AutorisationController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\DevisController;
use App\Http\Controllers\Api\CommissionController;
use App\Http\Controllers\Api\HistoriqueController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\EtatDesLieuxController;
use App\Http\Controllers\Api\SystemController;
use App\Http\Controllers\Api\PersonnelController;

Route::get('/user', function (Request $request) {
    return $request->user()->load('immobiliere');
})->middleware('auth:sanctum');

// Enregistrement des routes de diffusion (Broadcasting) via Sanctum
Broadcast::routes(['middleware' => ['auth:sanctum']]);

Route::prefix('auth')->group(function () {
    // CLIENTS
    Route::post('/register-client', [AuthController::class, 'registerClient']);
    Route::post('/login-client', [AuthController::class, 'loginClient']);

    // ADMIN & EMPLOYÉS
    Route::post('/login-user', [AuthController::class, 'loginUser']);
    Route::post('/register-user', [AuthController::class, 'registerUser']);
    Route::post('/forgot-password', [AuthController::class, 'requestPasswordReset']); // Nouvelle route publique

    // DÉCONNEXION
    Route::middleware('auth:sanctum')->post('/logout', [AuthController::class, 'logout']);
});

// GESTION INTERNE AGENCE (LOGO, PROFIL)
Route::middleware(['auth:sanctum'])->prefix('agency')->group(function () {
    Route::post('/logo', [\App\Http\Controllers\Api\AgencyController::class, 'updateLogo']);
    Route::get('/profile', [\App\Http\Controllers\Api\AgencyController::class, 'show']);
});

// ADMINISTRATION SYSTÈME (SAAS) - Villes & Communes
Route::prefix('system')->group(function () {
    Route::post('/setup-admin', [SystemController::class, 'setupSystemAdmin']);
});

// Routes Portail Client
Route::post('/client/support', [\App\Http\Controllers\Api\SystemSupportController::class, 'reportIssue']); // Route publique pour bugs/aide

// Routes Système (SaaS)
Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('/system/support', [\App\Http\Controllers\Api\SystemSupportController::class, 'index'])->middleware('can:manage-system'); // Uniquement Admin Système
});

// ROUTES PROTÉGÉES (VIA SANCTUM)
Route::middleware(['auth:sanctum', 'immo_status'])->group(function () {
    
    // LOCATIONS / BAUX
    Route::post('/locations/{id}/terminate', [LocationController::class, 'terminate']);
    Route::patch('/locations/{id}/toggle-status', [LocationController::class, 'toggleStatus']);
    Route::resource('locations', LocationController::class);

    // PROPRIÉTAIRES
    Route::get('/proprietaires', [ProprietaireController::class, 'index']);
    Route::post('/proprietaires', [ProprietaireController::class, 'store']);
    Route::get('/proprietaires/{id}', [ProprietaireController::class, 'show']);
    Route::put('/proprietaires/{id}', [ProprietaireController::class, 'update']);
    Route::delete('/proprietaires/{id}', [ProprietaireController::class, 'destroy']);
    Route::patch('/proprietaires/{id}/toggle', [ProprietaireController::class, 'toggleStatut']);

    // LOGEMENTS / BIENS
    Route::get('/logements/export/pdf', [LogementController::class, 'exportPdf']);
    Route::get('/logements', [LogementController::class, 'index']);
    Route::get('/logements/{id}', [LogementController::class, 'show']);
    Route::post('/logements', [LogementController::class, 'store']);
    Route::put('/logements/{id}', [LogementController::class, 'update']);
    Route::delete('/logements/{id}', [LogementController::class, 'destroy']);

    // LOCATAIRES
    Route::get('/lokataires', [LokataireController::class, 'index']);
    Route::post('/lokataires', [LokataireController::class, 'store']);
    Route::put('/lokataires/{id}', [LokataireController::class, 'update']);
    Route::delete('/lokataires/{id}', [LokataireController::class, 'destroy']);

    // PRESTATIONS DE SERVICE
    Route::get('/prestations', [PrestationController::class, 'index']);
    Route::post('/prestations', [PrestationController::class, 'store']);
    Route::put('/prestations/{id}', [PrestationController::class, 'update']);
    Route::delete('/prestations/{id}', [PrestationController::class, 'destroy']);
    Route::get('/prestations/export', [PrestationController::class, 'exportHistory']);
    Route::get('/prestations/{id}/receipt', [PrestationController::class, 'generateReceipt']);

    // UTILISATEURS & PERSONNEL GLOBAL
    Route::get('/users', [UserController::class, 'index']);
    Route::get('/users/{id}', [UserController::class, 'show']);
    Route::put('/users/{id}', [UserController::class, 'update']);
    Route::delete('/users/{id}', [UserController::class, 'destroy']);
    Route::patch('/users/{id}/toggle', [UserController::class, 'toggleStatut']);

    // GESTION DU PERSONNEL (Spécifique Agence)
    Route::get('/personnel', [PersonnelController::class, 'index']);
    Route::post('/personnel', [PersonnelController::class, 'store']);
    Route::get('/personnel/{id}', [PersonnelController::class, 'getDetails']);
    Route::put('/personnel/{id}', [PersonnelController::class, 'update']);
    Route::put('/personnel/{id}/permissions', [PersonnelController::class, 'updatePermissions']);
    Route::post('/personnel/{id}/reset-password', [PersonnelController::class, 'resetPassword']);

    // GESTION DES MENUS
    Route::get('/menus', [MenuController::class, 'index']);
    Route::post('/menus', [MenuController::class, 'store']);
    Route::put('/menus/{id}', [MenuController::class, 'update']);
    Route::delete('/menus/{id}', [MenuController::class, 'destroy']);

    // PERMISSIONS / AUTORISATIONS
    Route::get('/autorisations/{userId}', [AutorisationController::class, 'index']);
    Route::post('/autorisations/{userId}', [AutorisationController::class, 'storeOrUpdate']);
    Route::delete('/autorisations/{userId}', [AutorisationController::class, 'destroy']);

    // ÉTATS DES LIEUX
    Route::apiResource('etats-des-lieux', EtatDesLieuxController::class);
    Route::get('etats-des-lieux/{id}/pdf', [EtatDesLieuxController::class, 'exportPdf']);

    // COMMISSIONS
    Route::get('/commissions', [CommissionController::class, 'index']);
    Route::get('/commissions/stats', [CommissionController::class, 'getStats']);
    Route::post('/commissions/calculate/{prestationId}', [CommissionController::class, 'calculateFromPrestation']);

    // HISTORIQUE D'ACTIVITÉ
    Route::get('/historique', [HistoriqueController::class, 'index']);

    // MESSAGERIE
    Route::prefix('messages')->group(function () {
        Route::post('/client/send', [MessageController::class, 'sendFromClient']);
        Route::get('/client', [MessageController::class, 'getClientMessages']);
        Route::get('/admin', [MessageController::class, 'getAllMessages']);
        Route::post('/admin/reply/{messageId}', [MessageController::class, 'replyFromAdmin']);
        Route::patch('/admin/read/{messageId}', [MessageController::class, 'markAsRead']);
        Route::patch('/admin/read-all/{clientId}', [MessageController::class, 'markAllAsRead']);
        Route::get('/admin/unread-count', [MessageController::class, 'getUnreadCount']);
    });

    // NOTIFICATIONS
    Route::prefix('notifications')->group(function () {
        Route::get('/', [UserController::class, 'getNotifications']);
        Route::patch('/{id}/read', [UserController::class, 'markNotificationAsRead']);
        Route::patch('/read-all', [UserController::class, 'markAllNotificationsAsRead']);
    });

    // PORTAIL CLIENT (Propriétaires & Locataires)
    Route::middleware(['auth:sanctum'])->prefix('client-portal')->group(function () {
        Route::get('/dashboard', [\App\Http\Controllers\Api\ClientPortalController::class, 'getDashboard']);
        Route::get('/owner/assets', [\App\Http\Controllers\Api\ClientPortalController::class, 'getOwnerAssets']);
        Route::get('/tenant/rent-history', [\App\Http\Controllers\Api\ClientPortalController::class, 'getTenantRentHistory']);
        Route::get('/quittance/{id}/pdf', [\App\Http\Controllers\Api\ClientPortalController::class, 'generateQuittance']);
        Route::get('/decompte/{id}/pdf', [\App\Http\Controllers\Api\ClientPortalController::class, 'generateDecompte']);
    });
});

// Routes Géographiques Partagées
Route::middleware(['auth:sanctum'])->prefix('geography')->group(function () {
    Route::get('/villes', [App\Http\Controllers\Api\GeographyController::class, 'getVilles']);
    Route::get('/villes/{id}/communes', [App\Http\Controllers\Api\GeographyController::class, 'getCommunes']);
});

// ADMINISTRATION SYSTÈME (SUPER-ADMIN UNIQUEMENT)
Route::middleware(['auth:sanctum', 'super_admin'])->prefix('system')->group(function () {
    Route::get('/immobilieres', [SystemController::class, 'index']);
    Route::post('/immobilieres', [SystemController::class, 'store']);
    Route::put('/immobilieres/{id}', [SystemController::class, 'update']);
    Route::get('/stats', [SystemController::class, 'getStats']);
    Route::post('/immobilieres/{id}/admins', [SystemController::class, 'createAdmin']);
    Route::post('/admins/{id}/reset-password', [SystemController::class, 'resetAdminPassword']);
    
    Route::get('/admins', [SystemController::class, 'getSystemAdmins']);
    Route::get('/logs', [SystemController::class, 'getLogs']);
    Route::get('/settings', [SystemController::class, 'getSettings']);
    Route::get('/geography', [SystemController::class, 'getGeographyStats']);
    
    // Gestion des Immobilières (Suppression & Avertissement)
    Route::delete('/immobilieres/{id}', [SystemController::class, 'destroy']);
    Route::post('/immobilieres/{id}/warning', [SystemController::class, 'sendWarning']);
    Route::delete('/immobilieres/{id}/admins', [SystemController::class, 'deleteAdmin']);
});

// WEBSTREAMER / WEBSTOKER
Route::prefix('webstreamer')->group(function () {
    Route::get('/status', [\App\Http\Controllers\Api\WebStreamerController::class, 'getStatus']);
    Route::post('/start', [\App\Http\Controllers\Api\WebStreamerController::class, 'startStream']);
    Route::post('/stop/{id}', [\App\Http\Controllers\Api\WebStreamerController::class, 'stopStream']);
});