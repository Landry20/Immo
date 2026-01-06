import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { MainLayout } from "./components/MainLayout";
import { MobileBlocker } from "./components/MobileBlocker";

// Pages module immobilier
import Landing from "./pages/immobilier/Landing";
import Dashboard from "./pages/immobilier/Dashboard";
import Logements from "./pages/immobilier/Logements";
import Proprietaires from "./pages/immobilier/Proprietaires";
import Locations from "./pages/immobilier/Locations";
import Locataires from "./pages/immobilier/Locataires";
import Paiements from "./pages/immobilier/Paiements";
import Commissions from "./pages/immobilier/Commissions";
import Commandes from "./pages/immobilier/Commandes";
import Messages from "./pages/immobilier/Messages";
import Prestations from "./pages/immobilier/Prestations";
import Personnel from "./pages/immobilier/Personnel";
import Autorisations from "./pages/immobilier/Autorisations";
import Historique from "./pages/immobilier/Historique";
import EtatDesLieux from "./pages/immobilier/EtatDesLieux";
import PayoutsHistory from "./pages/immobilier/PayoutsHistory"; // Page dédiée Payouts
import TenantPaymentDetails from "./pages/immobilier/TenantPaymentDetails";
import Profil from "./pages/immobilier/Profil";
import Login from "./pages/immobilier/Login";
import NotFound from "./pages/NotFound";
import Visiteurs from "./pages/immobilier/Visiteurs";

const queryClient = new QueryClient();

/**
 * Point d'entrée principal de l'application React.
 * Configure les fournisseurs globaux (Thème, Tooltip, Auth, Requêtes)
 * et gère le routage de l'application.
 */
const App = () => (
  <QueryClientProvider client={queryClient}>
    {/* Gestion du thème clair/sombre */}
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <TooltipProvider>
        {/* Composants de notification (Toast) */}
        <Toaster />
        <Sonner />
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          {/* Fournisseur de contexte d'authentification */}
          <AuthProvider>
            {/* Bloqueur pour forcer l'usage sur ordinateur si nécessaire */}
            <MobileBlocker>
              <Routes>
                {/* Redirection par défaut vers la connexion */}
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/visiteurs" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />

                {/* Routes protégées (nécessitent d'être connecté) */}
                <Route element={
                  <ProtectedRoute>
                    <MainLayout />
                  </ProtectedRoute>
                }>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/proprietaires" element={<Proprietaires />} />
                  <Route path="/locataires" element={<Locataires />} />
                  <Route path="/logements" element={<Logements />} />
                  <Route path="/locations" element={<Locations />} />
                  <Route path="/paiements" element={<Paiements />} />
                  <Route path="/commissions" element={<Commissions />} />
                  <Route path="/commandes" element={<Commandes />} />
                  <Route path="/messages" element={<Messages />} />
                  <Route path="/prestations" element={<Prestations />} />
                  <Route path="/prestations/:locationId" element={<TenantPaymentDetails />} />
                  <Route path="/personnel" element={<Personnel />} />
                  <Route path="/autorisations" element={<Autorisations />} />
                  <Route path="/historique" element={<Historique />} />
                  <Route path="/etat-des-lieux" element={<EtatDesLieux />} />
                  <Route path="/payouts" element={<PayoutsHistory />} />
                  <Route path="/profil" element={<Profil />} />
                </Route>

                {/* Page 404 pour les routes inconnues */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </MobileBlocker>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;

