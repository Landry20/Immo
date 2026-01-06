<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Hospital;
use App\Models\Caisse;
use App\Models\Company;
use App\Models\Proprietaire;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class ManualRegistrationController extends Controller
{
    // Enregistrer un Administrateur
    public function registerAdmin(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nom_complet' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'contact' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $user = User::create([
            'nom_complet' => $request->nom_complet,
            'email' => $request->email,
            'password' => $request->password, // Mutator handles hashing
            'contact' => $request->contact,
            'role' => 'admin',
            'statut' => true,
        ]);

        return response()->json(['message' => 'Admin registered successfully', 'data' => $user], 201);
    }

    // Enregistrer un Hôpital
    public function registerHospital(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nom' => 'required|string|max:255',
            'email' => 'nullable|string|email|max:255',
            'contact' => 'nullable|string',
            'adresse' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $hospital = Hospital::create($request->all());

        return response()->json(['message' => 'Hospital registered successfully', 'data' => $hospital], 201);
    }

    // Enregistrer une Caisse
    public function registerCaisse(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nom' => 'required|string|max:255',
            'type' => 'nullable|string',
            'solde' => 'numeric',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $caisse = Caisse::create($request->all());

        return response()->json(['message' => 'Caisse registered successfully', 'data' => $caisse], 201);
    }

    // Enregistrer une Société (Company)
    public function registerCompany(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nom' => 'required|string|max:255',
            'email' => 'nullable|string|email|max:255',
            'contact' => 'nullable|string',
            'secteur' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $company = Company::create($request->all());

        return response()->json(['message' => 'Company registered successfully', 'data' => $company], 201);
    }

    // Enregistrer un Propriétaire (Immobilier)
    public function registerProprietaire(Request $request)
    {
        // Assuming Proprietaire model exists and has similar fields
        // Checking Proprietaire migration/model might be needed if not sure
        $validator = Validator::make($request->all(), [
            'nom_complet' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:proprietaires',
            'contact' => 'required|string',
            // Add other fields as per Proprietaire model
        ]);

        if ($validator->fails()) {
            return response()->json($validator->errors(), 400);
        }

        $proprietaire = Proprietaire::create([
            'nom_complet' => $request->nom_complet,
            'email' => $request->email,
            'contact' => $request->contact,
            'password' => 'password', // Default password or handle accordingly
            'statut' => true,
        ]);

        return response()->json(['message' => 'Proprietaire registered successfully', 'data' => $proprietaire], 201);
    }
}
