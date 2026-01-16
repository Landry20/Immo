import { useState, useEffect } from "react";
import { X, ShieldAlert, BadgeCheck, Info } from "lucide-react";
import { Button } from "./ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "react-router-dom";

export const PWAInstallPrompt = () => {
    const [deferredPrompt, setDeferredPrompt] = useState<any>((window as any).deferredPrompt || null);
    const [isVisible, setIsVisible] = useState(false);
    const [isAppMode, setIsAppMode] = useState(false);
    const [swStatus, setSwStatus] = useState("Vérification...");
    const { toast } = useToast();
    const location = useLocation();

    const isSystem = location.pathname.startsWith('/system');
    const appName = isSystem ? "System Core" : "Riad Immo Express";
    const appLogo = isSystem ? "/system-logo.png" : "/logo.png";

    const protocol = window.location.protocol;
    const isSecure = protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

    const handleInstall = async () => {
        const prompt = deferredPrompt || (window as any).deferredPrompt;

        if (prompt) {
            try {
                toast({ title: "PWA", description: "Lancement de l'installation..." });
                prompt.prompt();
                const { outcome } = await prompt.userChoice;
                if (outcome === "accepted") {
                    setDeferredPrompt(null);
                    (window as any).deferredPrompt = null;
                    setIsVisible(false);
                }
            } catch (err: any) {
                toast({ title: "Erreur Navigateur", description: err.message, variant: "destructive" });
            }
        } else {
            toast({
                title: "Installation bloquée",
                description: !isSecure
                    ? "Connexion non sécurisée (HTTP). HTTPS est obligatoire."
                    : "Le navigateur refuse le signal. Essayez 'Réinitialiser' ci-dessous.",
                variant: "destructive"
            });
        }
    };

    const handleReset = async () => {
        try {
            toast({ title: "Réinitialisation", description: "Nettoyage du système PWA..." });
            // Unregister Service Workers
            if ('serviceWorker' in navigator) {
                const registrations = await navigator.serviceWorker.getRegistrations();
                for (let registration of registrations) {
                    await registration.unregister();
                }
            }
            // Clear Caches
            const cacheNames = await caches.keys();
            for (let cacheName of cacheNames) {
                await caches.delete(cacheName);
            }
            toast({ title: "Succès", description: "Système nettoyé. Rechargement..." });
            setTimeout(() => window.location.reload(), 1500);
        } catch (err) {
            window.location.reload();
        }
    };

    useEffect(() => {
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
        setIsAppMode(isStandalone);

        if (isStandalone) return;

        // Diagnostic Service Worker plus profond
        const checkSW = async () => {
            if ('serviceWorker' in navigator) {
                const reg = await navigator.serviceWorker.getRegistration();
                if (reg) {
                    setSwStatus(reg.active ? "Actif ✅" : "Initialisation... ⏳");
                } else {
                    const globalError = (window as any).swError;
                    setSwStatus(globalError ? `Erreur SW ❌` : "Inactif ❌");
                }
            } else {
                setSwStatus("Non supporté ❌");
            }
        };

        checkSW();
        const swInterval = setInterval(checkSW, 2000);

        const timer = setTimeout(() => setIsVisible(true), 1000);

        const handler = (e: any) => {
            e.preventDefault();
            setDeferredPrompt(e);
            (window as any).deferredPrompt = e;
            setIsVisible(true);
            toast({ title: "Signal Capturé", description: "Le bouton 'Installer' est maintenant actif." });
        };

        window.addEventListener("beforeinstallprompt", handler);

        return () => {
            clearTimeout(timer);
            clearInterval(swInterval);
            window.removeEventListener("beforeinstallprompt", handler);
        };
    }, []);

    if (isAppMode) return null;

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ y: -150, opacity: 0 }}
                    animate={{ y: 20, opacity: 1 }}
                    exit={{ y: -150, opacity: 0 }}
                    className="fixed top-0 left-0 right-0 z-[100] flex justify-center pointer-events-none px-4"
                >
                    <div className="bg-background/95 border border-primary/20 shadow-2xl rounded-3xl p-5 flex flex-col gap-4 pointer-events-auto backdrop-blur-xl w-full max-w-md ring-1 ring-black/5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-1 rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
                                    <img src={appLogo} alt="Logo" className="h-10 w-10 object-contain rounded-lg" />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-bold text-foreground text-sm italic">{appName}</h3>
                                    <div className="flex gap-2 mt-1 text-[9px] font-bold">
                                        <span className={isSecure ? "text-green-500" : "text-red-500 underline"}>
                                            {isSecure ? <BadgeCheck className="inline h-3 w-3 mr-0.5" /> : <ShieldAlert className="inline h-3 w-3 mr-0.5" />}
                                            {isSecure ? "Sécurisé" : "Lien non sécurisé (HTTP)"}
                                        </span>
                                        <span className="text-muted-foreground uppercase tracking-widest text-[8px]">SW: {swStatus}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    onClick={handleInstall}
                                    size="sm"
                                    className="rounded-xl px-4 bg-primary hover:bg-primary-hover text-white font-bold h-9 text-xs shadow-lg shadow-primary/20"
                                >
                                    Installer
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setIsVisible(false)}
                                    className="rounded-xl h-9 w-9"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 p-3 bg-muted/40 rounded-2xl border border-white/10 dark:border-black/10 shadow-inner">
                            <div className="flex items-start gap-2">
                                <Info className="h-3 w-3 text-primary mt-0.5 shrink-0" />
                                <p className="text-[10px] text-muted-foreground leading-snug">
                                    {deferredPrompt
                                        ? "🎉 Le navigateur est prêt ! Cliquez sur 'Installer'."
                                        : "Si le bouton ne réagit pas, votre cache est peut-être bloqué."}
                                </p>
                            </div>

                            {!deferredPrompt && (
                                <div className="space-y-2">
                                    <Button
                                        variant="destructive"
                                        onClick={handleReset}
                                        size="sm"
                                        className="h-7 text-[9px] rounded-lg w-full bg-red-500/10 hover:bg-red-500/20 text-red-600 border border-red-500/20 shadow-none font-bold"
                                    >
                                        Réinitialiser le Système PWA
                                    </Button>

                                    {!isSecure && (
                                        <div className="p-2 border border-orange-500/20 bg-orange-500/5 rounded-lg text-[9px] text-orange-700 dark:text-orange-400">
                                            <strong>⚠️ Attention :</strong> Votre navigateur bloque l'installation car le site n'est pas en <strong>HTTPS</strong>.
                                            Contactez l'administrateur pour activer la sécurité SSL.
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
