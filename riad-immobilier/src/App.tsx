import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { MainLayout } from "./components/MainLayout";
import { MobileBlocker } from "./components/MobileBlocker";
import { ClientDashboardRedirect } from "./components/ClientDashboardRedirect";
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
import { ClientLayout } from "./components/layouts/ClientLayout";

// Portail Client
import ClientLogin from "./pages/client/ClientLogin";
import OwnerDashboard from "./pages/client/OwnerDashboard";
import TenantDashboard from "./pages/client/TenantDashboard";
const ClientProfile = lazy(() => import("@/pages/client/ClientProfile"));
const OwnerAssets = lazy(() => import("@/pages/client/OwnerAssets"));
const TenantLease = lazy(() => import("@/pages/client/TenantLease"));
const ClientDocuments = lazy(() => import("@/pages/client/ClientDocuments"));
const ClientMessages = lazy(() => import("@/pages/client/ClientMessages"));

const App = () => (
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

        {/* PORTAIL CLIENT */}
        <Route path="/client/login" element={<ClientLogin />} />
        <Route path="/client" element={
          <ProtectedRoute>
            <ClientLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<div className="h-full">
            {/* Redirection dynamique selon le type de client */}
            <ClientDashboardRedirect />
          </div>} />
          <Route path="owner/dashboard" element={<OwnerDashboard />} />
          <Route path="tenant/dashboard" element={<TenantDashboard />} />
          <Route path="assets" element={<OwnerAssets />} />
          <Route path="lease" element={<TenantLease />} />
          <Route path="documents" element={<ClientDocuments />} />
          <Route path="messages" element={<ClientMessages />} />
          <Route path="profile" element={<ClientProfile />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  </MobileBlocker>
);

export default App;
