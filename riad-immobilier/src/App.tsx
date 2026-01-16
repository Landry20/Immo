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
import { lazy, Suspense } from "react";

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
import PayoutsHistory from "./pages/immobilier/PayoutsHistory";
import TenantPaymentDetails from "./pages/immobilier/TenantPaymentDetails";
import Profil from "./pages/immobilier/Profil";
import Login from "./pages/immobilier/Login";
import NotFound from "./pages/NotFound";
import Visiteurs from "./pages/immobilier/Visiteurs";

// Pages module système (SAAS)
import SystemLogin from "./pages/system/SystemLogin";
import SystemDashboard from "./pages/system/SystemDashboard";
const GestionImmobilieres = lazy(() => import("@/pages/system/GestionImmobilieres"));
const SystemSubscriptions = lazy(() => import("@/pages/system/SystemSubscriptions"));
const SystemAdmins = lazy(() => import("@/pages/system/SystemAdmins"));
const SystemSecurity = lazy(() => import("@/pages/system/SystemSecurity"));
const SystemSettings = lazy(() => import("@/pages/system/SystemSettings"));
const SystemProfile = lazy(() => import("@/pages/system/SystemProfile"));
const SystemGeography = lazy(() => import("@/pages/system/SystemGeography"));
const SuspendedAccount = lazy(() => import("@/pages/error/SuspendedAccount"));
import { SystemLayout } from "./components/layouts/SystemLayout";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AuthProvider>
            <MobileBlocker>
              <Suspense fallback={
                <div className="h-screen flex items-center justify-center bg-background">
                  <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                </div>
              }>
                <Routes>
                  <Route path="/" element={<Navigate to="/login" replace />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/suspended" element={<SuspendedAccount />} />

                  {/* Routes protégées Agence */}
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

                  {/* ADMINISTRATION SYSTÈME (SAAS) */}
                  <Route path="/system/login" element={<SystemLogin />} />
                  <Route path="/system/*" element={
                    <ProtectedRoute>
                      <SystemLayout>
                        <Routes>
                          <Route index element={<Navigate to="dashboard" replace />} />
                          <Route path="dashboard" element={<SystemDashboard />} />
                          <Route path="immobilieres" element={<GestionImmobilieres />} />
                          <Route path="subscriptions" element={<SystemSubscriptions />} />
                          <Route path="admins" element={<SystemAdmins />} />
                          <Route path="security" element={<SystemSecurity />} />
                          <Route path="settings" element={<SystemSettings />} />
                          <Route path="geography" element={<SystemGeography />} />
                          <Route path="profil" element={<SystemProfile />} />
                        </Routes>
                      </SystemLayout>
                    </ProtectedRoute>
                  } />

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </MobileBlocker>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
