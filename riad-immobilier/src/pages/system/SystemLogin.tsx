import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ForgotPasswordDialog } from "@/components/modals/ForgotPasswordDialog";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Globe, ShieldCheck, Lock, Mail, Loader2, ArrowRight, Eye, EyeOff, Key, Smartphone, Sun, Moon, ShieldAlert, Zap } from "lucide-react";
import { toast } from "sonner";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";

export default function SystemLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { loginUser } = useAuth();
    const navigate = useNavigate();
    const { theme, setTheme } = useTheme();
    const [showResetDialog, setShowResetDialog] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isSubmitting) return;

        setIsSubmitting(true);
        const toastId = toast.loading("Séquence d'authentification...");

        try {
            const result = await loginUser(email, password, 'system');

            // Ensure it's a system admin
            if (result.user.immobiliere_id !== null) {
                toast.error("Accès révoqué : Entité non autorisée.", { id: toastId });
                return;
            }

            toast.success("Accès autorisé. Bienvenue, Administrateur.", { id: toastId });
            navigate("/system/dashboard");
        } catch (error: any) {
            toast.error(error.message || "Interruption du protocole d'accès.", { id: toastId });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#050505] relative overflow-hidden font-sans selection:bg-indigo-500/30">
            <PWAInstallPrompt />

            {/* Advanced Background Nexus */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-500/20 dark:bg-indigo-600/10 rounded-full blur-[150px] animate-pulse" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-500/20 dark:bg-purple-600/10 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '3s' }} />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] brightness-100 contrast-150 pointer-events-none" />

                {/* Grid Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#00000003_1px,transparent_1px),linear-gradient(to_bottom,#00000003_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:40px_40px]" />
            </div>

            <div className="absolute top-8 right-8 z-20">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    className="h-12 w-12 rounded-2xl hover:bg-zinc-100 dark:hover:bg-white/5 text-zinc-500 hover:text-black dark:hover:text-white transition-all border border-black/5 dark:border-white/5 active:scale-90"
                >
                    <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                </Button>
            </div>

            <div className="w-full max-w-[440px] p-6 relative z-10 animate-in fade-in zoom-in-95 duration-700">
                {/* Massive Branding Overlay */}
                <div className="absolute -top-40 left-1/2 -translate-x-1/2 opacity-[0.02] text-[20vw] font-black text-black dark:text-white pointer-events-none select-none tracking-tighter whitespace-nowrap">
                    NESTGUARD
                </div>

                <div className="text-center mb-16 space-y-6">
                    <div className="relative inline-flex group">
                        <div className="absolute -inset-8 bg-indigo-500/20 rounded-[3rem] blur-3xl opacity-50 group-hover:opacity-100 transition-opacity duration-700" />
                        <div className="relative w-32 h-32 rounded-[2.5rem] bg-white dark:bg-zinc-900 border-2 border-indigo-500/10 dark:border-white/10 flex items-center justify-center overflow-hidden p-6 shadow-2xl skew-x-1 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500">
                            <img src="/logo-shield.png" alt="NestGuard Logo" className="w-full h-full object-contain filter drop-shadow-[0_0_12px_rgba(79,70,229,0.9)]" />
                        </div>
                    </div>

                    <div className="space-y-3 relative">
                        <h1 className="text-6xl font-black text-black dark:text-white tracking-tighter uppercase italic leading-none">
                            Nest<span className="text-indigo-600 dark:text-indigo-500 not-italic">Guard</span>
                        </h1>
                        <div className="flex items-center justify-center gap-3">
                            <div className="h-[1px] w-8 bg-zinc-300 dark:bg-zinc-800" />
                            <p className="text-zinc-500 text-[11px] font-black uppercase tracking-[0.4em]">Secure Access Node</p>
                            <div className="h-[1px] w-8 bg-zinc-300 dark:bg-zinc-800" />
                        </div>
                    </div>
                </div>

                <div className="bg-white/80 dark:bg-white/[0.03] backdrop-blur-2xl border border-indigo-500/20 dark:border-white/[0.08] rounded-[2.5rem] p-10 shadow-xl dark:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)]">
                    <form onSubmit={handleLogin} className="space-y-8">
                        <div className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] ml-1">Access ID (Email)</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                                        <Mail className="h-4 w-4 text-zinc-400 dark:text-zinc-600 group-focus-within:text-indigo-500 transition-colors" />
                                    </div>
                                    <Input
                                        type="email"
                                        placeholder="terminal@nestguard.core"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="bg-zinc-50 dark:bg-black/40 border-indigo-500/20 dark:border-white/[0.08] text-black dark:text-white pl-14 h-15 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-800 font-bold"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-center px-1">
                                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Security Key</label>
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="text-[10px] font-black text-indigo-500 dark:text-indigo-400/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors uppercase tracking-widest"
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                                        <Lock className="h-4 w-4 text-zinc-400 dark:text-zinc-600 group-focus-within:text-indigo-500 transition-colors" />
                                    </div>
                                    <Input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className="bg-zinc-50 dark:bg-black/40 border-indigo-500/20 dark:border-white/[0.08] text-black dark:text-white pl-14 h-15 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-800 font-bold"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-2">
                                <button
                                    type="button"
                                    onClick={() => setRememberMe(!rememberMe)}
                                    className="flex items-center gap-3 group"
                                >
                                    <div className={cn(
                                        "w-12 h-6 rounded-full transition-all relative flex items-center px-1 border",
                                        rememberMe ? "bg-indigo-600 border-indigo-400 shadow-[0_0_15px_rgba(79,70,229,0.4)]" : "bg-black/10 dark:bg-black/50 border-indigo-500/20 dark:border-white/10"
                                    )}>
                                        <div className={cn(
                                            "w-4 h-4 rounded-full transition-all duration-300",
                                            rememberMe ? "translate-x-6 bg-white" : "translate-x-0 bg-zinc-400 dark:bg-zinc-700"
                                        )} />
                                    </div>
                                    <span className="text-[10px] font-black text-zinc-500 group-hover:text-zinc-800 dark:group-hover:text-zinc-300 uppercase tracking-widest transition-colors">Persistent Node</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowResetDialog(true)}
                                    className="text-[10px] font-black text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors uppercase tracking-[0.1em]"
                                >
                                    Protocole Perdu ?
                                </button>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full h-16 bg-black dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.2)] dark:shadow-[0_20px_40px_-10px_rgba(255,255,255,0.1)] active:scale-[0.98] transition-all group"
                        >
                            {isSubmitting ? (
                                <div className="flex items-center gap-3">
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    <span>Syncing...</span>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3">
                                    <span>Initiate Protocol</span>
                                    <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                </div>
                            )}
                        </Button>
                    </form>

                    <ForgotPasswordDialog open={showResetDialog} onOpenChange={setShowResetDialog} />
                </div>

                <div className="mt-12 flex flex-col items-center gap-6">
                    <Button
                        variant="ghost"
                        onClick={() => {
                            const event = new CustomEvent('pwa-prompt-request');
                            window.dispatchEvent(event);
                        }}
                        className="text-[9px] font-black text-zinc-500 dark:text-zinc-600 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-zinc-100 dark:hover:bg-white/5 gap-3 rounded-xl px-6 h-10 transition-all uppercase tracking-[0.2em]"
                    >
                        <Smartphone className="h-4 w-4" />
                        Install Local Instance
                    </Button>

                    <div className="flex items-center gap-6 opacity-30 group">
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="h-3 w-3 text-indigo-500 dark:text-indigo-400" />
                            <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Quantum AES-256</span>
                        </div>
                        <div className="w-1 h-1 bg-zinc-400 dark:bg-zinc-800 rounded-full" />
                        <div className="flex items-center gap-2">
                            <Globe className="h-3 w-3 text-blue-500 dark:text-blue-400" />
                            <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Node Cluster Alpha</span>
                        </div>
                    </div>
                </div>

                <p className="mt-12 text-center text-zinc-400 dark:text-zinc-700 text-[8px] font-black uppercase tracking-[0.3em]">
                    &copy; MMXXVI NestGuard Core Architecture . Build 4.9.2
                </p>
            </div>
        </div>
    );
}
