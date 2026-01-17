import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { PWAInstallBanner } from "@/components/PWAInstallBanner";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Home, Mail, Lock, Loader2, ArrowRight, UserCheck, Phone, HelpCircle, MessageSquare, ShieldAlert, AlertCircle, Key, Sun, Moon } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/services/apiClient";

export default function ClientLogin() {
    const [email, setEmail] = useState("");
    const [contact, setContact] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSupportOpen, setIsSupportOpen] = useState(false);
    const [supportMode, setSupportMode] = useState<'menu' | 'agency' | 'system'>('menu');
    const [bugMessage, setBugMessage] = useState("");
    const [isSendingBug, setIsSendingBug] = useState(false);

    const { loginClient } = useAuth();
    const navigate = useNavigate();
    const { theme, setTheme } = useTheme();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await loginClient(email, contact);
            toast.success("Bienvenue sur votre portail client !");
            navigate("/client/dashboard");
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Identifiants incorrects (Email ou Contact)");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendBug = async () => {
        if (!bugMessage.trim()) return;
        setIsSendingBug(true);
        try {
            await apiClient.post('/client/support', {
                email,
                contact,
                message: bugMessage,
                type: 'bug'
            });
            toast.success("Message envoyé ! L'équipe technique Black Agency va analyser ce problème.");
            setBugMessage("");
            setIsSupportOpen(false);
        } catch (error) {
            toast.error("Échec de l'envoi du message technique.");
        } finally {
            setIsSendingBug(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[#f8fafc] dark:bg-[#020617] p-4 relative overflow-hidden">
            {/* Décoration de fond */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/3" />

            {/* Bouton de contrôle (Thème) */}
            <div className="absolute top-6 right-6 z-50">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    className="rounded-2xl hover:bg-white dark:hover:bg-slate-800 shadow-xl border border-slate-100 dark:border-slate-800 w-12 h-12 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl transition-all"
                >
                    <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-amber-500" />
                    <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-blue-400" />
                </Button>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-[450px] z-10"
            >
                <div className="flex justify-center mb-8">
                    <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-6 py-3 rounded-2xl shadow-xl shadow-primary/10 border border-primary/10">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
                            <Home className="text-white w-6 h-6" />
                        </div>
                        <span className="text-2xl font-black bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
                            Gestion Immobilière
                        </span>
                    </div>
                </div>

                <PWAInstallBanner position="top" />

                <Card className="border-none shadow-2xl shadow-primary/5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-[2.5rem] overflow-hidden border border-white/20">
                    <CardHeader className="pt-10 pb-6 px-10">
                        <div className="bg-primary/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-primary">
                            <UserCheck className="w-6 h-6" />
                        </div>
                        <CardTitle className="text-2xl font-black tracking-tight">Portail Client</CardTitle>
                        <CardDescription className="text-slate-500 dark:text-slate-400 font-medium">
                            Propriétaires et Locataires, connectez-vous avec vos identifiants.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="px-10 pb-10">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Email</label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                    <Input
                                        type="email"
                                        placeholder="votre@email.com"
                                        className="pl-12 h-14 bg-slate-100/50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 focus-visible:bg-white dark:focus-visible:bg-slate-900 transition-all font-bold"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Téléphone (Contact)</label>
                                <div className="relative group">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                    <Input
                                        type="tel"
                                        placeholder="0102030405"
                                        className="pl-12 h-14 bg-slate-100/50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 focus-visible:bg-white dark:focus-visible:bg-slate-900 transition-all font-bold"
                                        value={contact}
                                        onChange={(e) => setContact(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-14 rounded-2xl text-sm font-black uppercase tracking-widest shadow-xl shadow-primary/20 bg-gradient-to-r from-primary to-accent hover:opacity-90 hover:scale-[1.01] active:scale-[0.99] transition-all mt-4"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <Loader2 className="animate-spin w-5 h-5 text-white" />
                                ) : (
                                    <span className="flex items-center gap-2">
                                        Se connecter <ArrowRight className="w-4 h-4" />
                                    </span>
                                )}
                            </Button>
                        </form>

                        <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800/50 text-center">
                            <Dialog open={isSupportOpen} onOpenChange={(open) => {
                                setIsSupportOpen(open);
                                if (!open) setSupportMode('menu');
                            }}>
                                <DialogTrigger asChild>
                                    <button className="text-xs text-slate-400 hover:text-primary transition-colors flex items-center gap-2 mx-auto font-bold group">
                                        <HelpCircle className="w-4 h-4 text-slate-300 group-hover:text-primary" />
                                        Besoin d'aide pour accéder au portail ?
                                    </button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[450px] rounded-[2.5rem] border-none p-0 overflow-hidden bg-white dark:bg-slate-900">
                                    <div className="bg-primary/5 p-8 border-b border-primary/10">
                                        <DialogHeader>
                                            <DialogTitle className="text-xl font-black flex items-center gap-3">
                                                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                                                    <HelpCircle className="w-6 h-6" />
                                                </div>
                                                Centre d'Aide
                                            </DialogTitle>
                                            <DialogDescription className="font-medium mt-2">
                                                Comment pouvons-nous vous aider aujourd'hui ?
                                            </DialogDescription>
                                        </DialogHeader>
                                    </div>

                                    <div className="p-8">
                                        <AnimatePresence mode="wait">
                                            {supportMode === 'menu' && (
                                                <motion.div
                                                    key="menu"
                                                    initial={{ opacity: 0, x: -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: 20 }}
                                                    className="space-y-4"
                                                >
                                                    <button
                                                        onClick={() => setSupportMode('agency')}
                                                        className="w-full p-6 bg-slate-50 dark:bg-slate-800/50 hover:bg-primary/5 dark:hover:bg-primary/5 rounded-3xl border border-transparent hover:border-primary/20 transition-all text-left flex items-start gap-4 group"
                                                    >
                                                        <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                                            <Key className="w-6 h-6 text-primary" />
                                                        </div>
                                                        <div>
                                                            <h5 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-xs">Accès impossible</h5>
                                                            <p className="text-[11px] text-slate-500 font-medium mt-1 leading-relaxed">Vous n'avez pas vos identifiants ou votre compte est inactif.</p>
                                                        </div>
                                                    </button>

                                                    <button
                                                        onClick={() => setSupportMode('system')}
                                                        className="w-full p-6 bg-slate-50 dark:bg-slate-800/50 hover:bg-accent/5 dark:hover:bg-accent/5 rounded-3xl border border-transparent hover:border-accent/20 transition-all text-left flex items-start gap-4 group"
                                                    >
                                                        <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                                            <ShieldAlert className="w-6 h-6 text-accent" />
                                                        </div>
                                                        <div>
                                                            <h5 className="font-black text-slate-900 dark:text-white uppercase tracking-wider text-xs">Bug ou Problème Technique</h5>
                                                            <p className="text-[11px] text-slate-500 font-medium mt-1 leading-relaxed">Signaler un dysfonctionnement du site à l'équipe technique Black Agency.</p>
                                                        </div>
                                                    </button>
                                                </motion.div>
                                            )}

                                            {supportMode === 'agency' && (
                                                <motion.div
                                                    key="agency"
                                                    initial={{ opacity: 0, x: 20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className="space-y-6 text-center py-4"
                                                >
                                                    <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/20 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                                                        <MessageSquare className="w-10 h-10 text-indigo-500" />
                                                    </div>
                                                    <div className="bg-indigo-50/50 dark:bg-indigo-900/10 p-6 rounded-3xl border border-indigo-100 dark:border-indigo-900/30">
                                                        <p className="text-sm text-indigo-900 dark:text-indigo-200 font-black uppercase tracking-widest mb-2 italic">Instruction</p>
                                                        <p className="text-sm font-bold text-slate-600 dark:text-slate-300 leading-relaxed">
                                                            Veuillez contacter votre <span className="text-primary font-black">Agence Immobilière</span> directement.
                                                            Ils sont les seuls habilités à vous fournir ou réinitialiser vos identifiants de connexion.
                                                        </p>
                                                    </div>
                                                    <Button
                                                        variant="ghost"
                                                        className="text-xs font-black uppercase tracking-widest"
                                                        onClick={() => setSupportMode('menu')}
                                                    >
                                                        Retour
                                                    </Button>
                                                </motion.div>
                                            )}

                                            {supportMode === 'system' && (
                                                <motion.div
                                                    key="system"
                                                    initial={{ opacity: 0, x: 20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    className="space-y-6"
                                                >
                                                    <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-2xl border border-amber-100 dark:border-amber-900/30">
                                                        <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                                                        <p className="text-[10px] font-bold text-amber-700 dark:text-amber-300">
                                                            Ce message sera envoyé directement au support technique du système (Black Agency) pour enquête.
                                                        </p>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Décrivez le problème rencontré</label>
                                                        <Textarea
                                                            placeholder="Décrivez précisément ce qui ne fonctionne pas..."
                                                            className="min-h-[120px] rounded-2xl border-none bg-slate-100/50 dark:bg-slate-800/50 font-medium focus-visible:ring-accent/20"
                                                            value={bugMessage}
                                                            onChange={(e) => setBugMessage(e.target.value)}
                                                        />
                                                    </div>

                                                    <div className="flex gap-3">
                                                        <Button
                                                            variant="ghost"
                                                            className="flex-1 rounded-2xl h-12 font-black uppercase tracking-widest h-14"
                                                            onClick={() => setSupportMode('menu')}
                                                        >
                                                            Retour
                                                        </Button>
                                                        <Button
                                                            className="flex-[2] rounded-2xl h-12 bg-accent hover:bg-accent/90 text-white font-black uppercase tracking-widest h-14 shadow-lg shadow-accent/20"
                                                            onClick={handleSendBug}
                                                            disabled={isSendingBug || !bugMessage.trim()}
                                                        >
                                                            {isSendingBug ? <Loader2 className="w-5 h-5 animate-spin" /> : "Envoyer le rapport"}
                                                        </Button>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}
