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

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Register Broadcasting Routes using Sanctum
Broadcast::routes(['middleware' => ['auth:sanctum']]);

Route::prefix('auth')->group(function () {
    // CLIENTS
    Route::post('/register-client', [AuthController::class, 'registerClient']);
    Route::post('/login-client', [AuthController::class, 'loginClient']);

    // ADMIN & EMPLOYÉS
    Route::post('/login-user', [AuthController::class, 'loginUser']);
    Route::post('/register-user', [AuthController::class, 'registerUser']);

    // DÉCONNEXION
    Route::middleware('auth:sanctum')->post('/logout', [AuthController::class, 'logout']);
});

// GEOGRAPHY
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/villes', [App\Http\Controllers\Api\GeographyController::class, 'getVilles']);
    Route::get('/villes/{id}/communes', [App\Http\Controllers\Api\GeographyController::class, 'getCommunes']);
});

// LOCATIONS
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/locations/{id}/terminate', [LocationController::class, 'terminate']);
    Route::patch('/locations/{id}/toggle-status', [LocationController::class, 'toggleStatus']);
    Route::resource('locations', LocationController::class);
}); 

// PROPRIÉTAIRES
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/proprietaires', [ProprietaireController::class, 'index']);
    Route::post('/proprietaires', [ProprietaireController::class, 'store']);
    Route::get('/proprietaires/{id}', [ProprietaireController::class, 'show']);
    Route::put('/proprietaires/{id}', [ProprietaireController::class, 'update']);
    Route::delete('/proprietaires/{id}', [ProprietaireController::class, 'destroy']);
    Route::patch('/proprietaires/{id}/toggle', [ProprietaireController::class, 'toggleStatut']);
});

// LOGEMENTS
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/logements/export/pdf', [LogementController::class, 'exportPdf']);
    Route::get('/logements', [LogementController::class, 'index']);
    Route::get('/logements/{id}', [LogementController::class, 'show']);
    Route::post('/logements', [LogementController::class, 'store']);
    Route::put('/logements/{id}', [LogementController::class, 'update']);
    Route::delete('/logements/{id}', [LogementController::class, 'destroy']);
});

// LOCATAIRES
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/lokataires', [LokataireController::class, 'index']);
    Route::post('/lokataires', [LokataireController::class, 'store']);
    Route::put('/lokataires/{id}', [LokataireController::class, 'update']);
    Route::delete('/lokataires/{id}', [LokataireController::class, 'destroy']);
});

// PRESTATIONS
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/prestations', [PrestationController::class, 'index']);
    Route::post('/prestations', [PrestationController::class, 'store']);
    Route::put('/prestations/{id}', [PrestationController::class, 'update']);
    Route::delete('/prestations/{id}', [PrestationController::class, 'destroy']);
    Route::get('/prestations/export', [PrestationController::class, 'exportHistory']);
    Route::get('/prestations/{id}/receipt', [PrestationController::class, 'generateReceipt']);
});

// UTILISATEURS
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/users', [UserController::class, 'index']);
    Route::get('/users/{id}', [UserController::class, 'show']);
    Route::put('/users/{id}', [UserController::class, 'update']);
    Route::delete('/users/{id}', [UserController::class, 'destroy']);
    Route::patch('/users/{id}/toggle', [UserController::class, 'toggleStatut']);

    // PERSONNEL SPECIFIC
    Route::get('/personnel', [\App\Http\Controllers\Api\PersonnelController::class, 'index']);
    Route::post('/personnel', [\App\Http\Controllers\Api\PersonnelController::class, 'store']);
    Route::get('/personnel/{id}', [\App\Http\Controllers\Api\PersonnelController::class, 'show']);
    Route::put('/personnel/{id}', [\App\Http\Controllers\Api\PersonnelController::class, 'update']);
    Route::put('/personnel/{id}/permissions', [\App\Http\Controllers\Api\PersonnelController::class, 'updatePermissions']);
});

// MENUS
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/menus', [MenuController::class, 'index']);
    Route::post('/menus', [MenuController::class, 'store']);
    Route::put('/menus/{id}', [MenuController::class, 'update']);
    Route::delete('/menus/{id}', [MenuController::class, 'destroy']);
});

// AUTORISATIONS
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/autorisations/{userId}', [AutorisationController::class, 'index']);
    Route::post('/autorisations/{userId}', [AutorisationController::class, 'storeOrUpdate']);
    Route::delete('/autorisations/{userId}', [AutorisationController::class, 'destroy']);
});

// ÉTATS DES LIEUX
Route::middleware('auth:sanctum')->group(function () {
    Route::apiResource('etats-des-lieux', EtatDesLieuxController::class);
    Route::get('etats-des-lieux/{id}/pdf', [EtatDesLieuxController::class, 'exportPdf']);
});

// COMMISSIONS
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/commissions', [CommissionController::class, 'index']);
    Route::get('/commissions/stats', [CommissionController::class, 'getStats']);
    Route::post('/commissions/calculate/{prestationId}', [CommissionController::class, 'calculateFromPrestation']);
});

// HISTORIQUE
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/historique', [HistoriqueController::class, 'index']);
});

// MESSAGES - CLIENT
Route::middleware('auth:sanctum')->prefix('messages')->group(function () {
    // Client envoie un message
    Route::post('/client/send', [MessageController::class, 'sendFromClient']);
    // Client récupère ses messages
    Route::get('/client', [MessageController::class, 'getClientMessages']);
});

// MESSAGES - ADMIN/EMPLOYE
Route::middleware('auth:sanctum')->prefix('messages')->group(function () {
    // Récupérer tous les messages
    Route::get('/admin', [MessageController::class, 'getAllMessages']);
    // Répondre à un message
    Route::post('/admin/reply/{messageId}', [MessageController::class, 'replyFromAdmin']);
    // Marquer comme lu
    Route::patch('/admin/read/{messageId}', [MessageController::class, 'markAsRead']);
    // Marquer tous les messages d'un client comme lus
    Route::patch('/admin/read-all/{clientId}', [MessageController::class, 'markAllAsRead']);
    // Compter les messages non lus
    Route::get('/admin/unread-count', [MessageController::class, 'getUnreadCount']);
});

// NOTIFICATIONS
Route::middleware('auth:sanctum')->prefix('notifications')->group(function () {
    Route::get('/', [UserController::class, 'getNotifications']);
    Route::patch('/{id}/read', [UserController::class, 'markNotificationAsRead']);
    Route::patch('/read-all', [UserController::class, 'markAllNotificationsAsRead']);
});

// MANUAL REGISTRATION (For Insomnia/Admin use)
Route::prefix('manual')->group(function () {
    Route::post('/register-admin', [\App\Http\Controllers\Api\ManualRegistrationController::class, 'registerAdmin']);
    Route::post('/register-hospital', [\App\Http\Controllers\Api\ManualRegistrationController::class, 'registerHospital']);
    Route::post('/register-caisse', [\App\Http\Controllers\Api\ManualRegistrationController::class, 'registerCaisse']);
    Route::post('/register-company', [\App\Http\Controllers\Api\ManualRegistrationController::class, 'registerCompany']);
    Route::post('/register-proprietaire', [\App\Http\Controllers\Api\ManualRegistrationController::class, 'registerProprietaire']);
});

// WEBSTREAMER / WEBSTOKER
Route::prefix('webstreamer')->group(function () {
    Route::get('/status', [\App\Http\Controllers\Api\WebStreamerController::class, 'getStatus']);
    Route::post('/start', [\App\Http\Controllers\Api\WebStreamerController::class, 'startStream']);
    Route::post('/stop/{id}', [\App\Http\Controllers\Api\WebStreamerController::class, 'stopStream']);
});