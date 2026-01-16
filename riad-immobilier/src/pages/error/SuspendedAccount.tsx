import { useNavigate } from "react-router-dom";
import { ShieldAlert, LogOut, MessageSquare, PhoneCall, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function SuspendedAccount() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden font-sans">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-red-500/5 rounded-full blur-[150px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-500/5 rounded-full blur-[120px]" />
            </div>

            <div className="w-full max-w-2xl px-8 relative z-10">
                <div className="text-center space-y-8">
                    <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-red-500/10 border border-red-500/20 text-red-500 mb-4"
                    >
                        <ShieldAlert className="h-12 w-12" />
                    </motion.div>

                    <div className="space-y-4">
                        <motion.h1
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.1 }}
                            className="text-4xl md:text-5xl font-black text-foreground tracking-tight"
                        >
                            Accès <span className="text-red-500">Suspendu</span>
                        </motion.h1>
                        <motion.p
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed"
                        >
                            Votre compte entreprise est actuellement inactif. Cela peut être dû à un abonnement expiré ou à une maintenance en cours.
                        </motion.p>
                    </div>

                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-8"
                    >
                        <div className="p-6 rounded-3xl bg-muted/50 border border-border/50 text-left space-y-3">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                <MessageSquare className="h-5 w-5" />
                            </div>
                            <h3 className="font-bold">Assistance par Chat</h3>
                            <p className="text-xs text-muted-foreground">Discutez avec notre équipe support pour réactiver vos accès instantanément.</p>
                            <Button variant="link" className="p-0 h-auto text-primary font-bold text-xs uppercase tracking-widest">
                                Lancer le chat
                            </Button>
                        </div>

                        <div className="p-6 rounded-3xl bg-muted/50 border border-border/50 text-left space-y-3">
                            <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500">
                                <PhoneCall className="h-5 w-5" />
                            </div>
                            <h3 className="font-bold">Contact Téléphonique</h3>
                            <p className="text-xs text-muted-foreground">Appelez-nous directement au +225 000 000 00 pour toute question urgente.</p>
                            <Button variant="link" className="p-0 h-auto text-green-600 font-bold text-xs uppercase tracking-widest">
                                Voir les numéros
                            </Button>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-12"
                    >
                        <Button
                            variant="outline"
                            className="rounded-2xl h-12 px-8 gap-2 border-border/50 hover:bg-muted transition-all"
                            onClick={() => window.location.reload()}
                        >
                            <RefreshCcw className="h-4 w-4" />
                            Réessayer
                        </Button>
                        <Button
                            className="rounded-2xl h-12 px-8 gap-2 bg-foreground text-background hover:bg-foreground/90 transition-all font-bold"
                            onClick={() => navigate("/login")}
                        >
                            <LogOut className="h-4 w-4" />
                            Retour au Login
                        </Button>
                    </motion.div>
                </div>

                <p className="mt-16 text-center text-muted-foreground/40 text-[10px] uppercase font-bold tracking-[0.2em]">
                    &copy; 2026 Platform Real Estate Core . Sécurité SaaS Active
                </p>
            </div>
        </div>
    );
}
