import { createRoot } from "react-dom/client";
import { registerSW } from 'virtual:pwa-register';
import App from "./App.tsx";
import "./index.css";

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

createRoot(document.getElementById("root")!).render(<App />);
