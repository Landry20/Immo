import { createRoot } from "react-dom/client";
import { registerSW } from 'virtual:pwa-register';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import App from "./App.tsx";
import "./index.css";

const queryClient = new QueryClient();

// Enregistrement du Service Worker avec diagnostic
const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
        console.log("PWA: Nouvelle version disponible.");
    },
    onOfflineReady() {
        console.log("PWA: Application prête pour le mode hors-ligne.");
    },
    onRegistered(r) {
        console.log("PWA: Service Worker enregistré avec succès.", r);
        (window as any).swStatus = "Actif";
    },
    onRegisterError(error) {
        console.error("PWA: Erreur d'enregistrement.", error);
        (window as any).swError = error.message;
        (window as any).swStatus = "Erreur";
    }
});

// Capture globale redondante de l'événement PWA
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    (window as any).deferredPrompt = e;
    window.dispatchEvent(new CustomEvent('pwa-prompt-ready'));
    console.log("PWA: Événement capturé dans main.tsx");
});

createRoot(document.getElementById("root")!).render(
    <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
            <TooltipProvider>
                <Toaster />
                <Sonner />
                <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <AuthProvider>
                        <App />
                    </AuthProvider>
                </BrowserRouter>
            </TooltipProvider>
        </ThemeProvider>
    </QueryClientProvider>
);
