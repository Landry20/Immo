import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Smartphone, X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PWAInstallBannerProps {
    position?: "top" | "bottom";
}

export function PWAInstallBanner({ position = "top" }: PWAInstallBannerProps) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const checkPrompt = () => {
            if ((window as any).deferredPrompt) {
                setIsVisible(true);
            }
        };

        window.addEventListener('pwa-prompt-ready', checkPrompt);
        // Initial check
        checkPrompt();

        return () => window.removeEventListener('pwa-prompt-ready', checkPrompt);
    }, []);

    const handleInstall = () => {
        const event = new CustomEvent('pwa-prompt-request');
        window.dispatchEvent(event);
    };

    const handleClose = () => {
        setIsVisible(false);
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, y: position === "top" ? -100 : 100 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: position === "top" ? -100 : 100 }}
                    className={`fixed ${position === "top" ? "top-2 md:top-4" : "bottom-2 md:bottom-4"} left-2 right-2 md:left-4 md:right-4 z-[100] flex justify-center pointer-events-none`}
                >
                    <div className="w-full max-w-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border border-primary/20 rounded-2xl md:rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-3 md:p-4 flex items-center justify-between pointer-events-auto overflow-hidden relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity" />

                        <div className="flex items-center gap-3 md:gap-4 relative z-10 min-w-0">
                            <div className="w-10 h-10 md:w-12 md:h-12 bg-primary/10 rounded-xl md:rounded-2xl flex items-center justify-center text-primary shrink-0 transition-transform">
                                <Smartphone className="w-5 h-5 md:w-6 md:h-6" />
                            </div>
                            <div className="min-w-0">
                                <h4 className="text-[10px] md:text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider truncate">Installer l'App</h4>
                                <p className="text-[9px] md:text-[11px] text-slate-500 font-medium line-clamp-1 md:line-clamp-none">Accès rapide sur l'écran d'accueil</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 md:gap-3 relative z-10 shrink-0">
                            <Button
                                onClick={handleInstall}
                                className="rounded-xl px-4 md:px-6 bg-primary text-white font-black text-[9px] md:text-xs h-8 md:h-10 shadow-lg shadow-primary/20 transition-all"
                            >
                                <Download className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" /> INSTALLER
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={handleClose}
                                className="rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 h-8 w-8 md:h-10 md:w-10 px-0"
                            >
                                <X className="w-4 h-4 md:w-5 md:h-5" />
                            </Button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
