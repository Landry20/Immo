import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
    UserCircle,
    Mail,
    Lock,
    ShieldCheck,
    ShieldAlert,
    Save,
    LogOut,
    Key,
    Fingerprint,
    Cpu,
    Camera
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SystemProfile() {
    const { user, logout } = useAuth();
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = () => {
        setIsSaving(true);
        setTimeout(() => {
            setIsSaving(false);
            toast.success("Identité opératrice mise à jour.");
        }, 1500);
    };

    return (
        <div className="max-w-5xl mx-auto space-y-16 animate-in fade-in slide-in-from-top-10 duration-1000">
            {/* Massive Hero Section */}
            <div className="relative h-[300px] rounded-[4rem] overflow-hidden bg-white dark:bg-[#0a0a0a] border border-indigo-500/20 dark:border-white/[0.05] shadow-2xl group">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-1000" />
                <div className="absolute top-0 right-0 p-20 opacity-[0.03] pointer-events-none">
                    <Fingerprint className="w-64 h-64 text-black dark:text-white" />
                </div>

                <div className="absolute bottom-0 left-0 w-full p-12 flex items-center gap-10">
                    <div className="relative group/avatar">
                        <div className="w-32 h-32 rounded-[2.5rem] bg-indigo-500/10 dark:bg-zinc-950 border-4 border-white dark:border-black flex items-center justify-center overflow-hidden shadow-2xl relative">
                            <UserCircle className="w-16 h-16 text-indigo-600 dark:text-indigo-500" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                                <Camera className="w-8 h-8 text-white" />
                            </div>
                        </div>
                        <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-emerald-500 border-4 border-white dark:border-black flex items-center justify-center shadow-lg">
                            <div className="w-2 h-2 rounded-full bg-white dark:bg-black animate-pulse" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 dark:bg-white/10 rounded-full backdrop-blur-md border border-indigo-500/20 dark:border-white/10">
                            <ShieldCheck className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-white">Opérateur Système Autorisé</span>
                        </div>
                        <h1 className="text-5xl font-black text-black dark:text-white tracking-tighter uppercase italic italic">{user?.nom_complet}</h1>
                        <p className="text-zinc-500 text-sm font-black uppercase tracking-[0.4em]">{user?.email}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Information Card */}
                <div className="lg:col-span-2 space-y-12">
                    <div className="bg-white dark:bg-[#0a0a0a] border border-indigo-500/20 dark:border-white/[0.05] rounded-[3rem] p-10 shadow-xl dark:shadow-2xl space-y-10">
                        <h3 className="text-xl font-black text-black dark:text-white uppercase italic tracking-tight flex items-center gap-4">
                            <UserCircle className="w-6 h-6 text-indigo-500 dark:text-indigo-400" />
                            Identifiants de l'Unité
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-zinc-600 dark:text-zinc-600 uppercase tracking-[0.3em] px-1">Nom Complet Opérateur</label>
                                <Input defaultValue={user?.nom_complet} className="h-16 bg-zinc-50 dark:bg-white/[0.02] border-indigo-500/10 dark:border-white/[0.05] rounded-2xl px-6 font-bold text-black dark:text-white focus:ring-4 focus:ring-indigo-500/10 transition-all" />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-zinc-600 dark:text-zinc-600 uppercase tracking-[0.3em] px-1">Email de Liaison</label>
                                <Input defaultValue={user?.email} className="h-16 bg-zinc-50 dark:bg-white/[0.02] border-indigo-500/10 dark:border-white/[0.05] rounded-2xl px-6 font-bold text-black dark:text-white focus:ring-4 focus:ring-indigo-500/10 transition-all" />
                            </div>
                        </div>

                        <div className="pt-6">
                            <Button onClick={handleSave} disabled={isSaving} className="h-16 px-10 bg-black dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.3em] flex items-center gap-4 shadow-xl active:scale-95 transition-all">
                                {isSaving ? <Cpu className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                Synchroniser Profil
                            </Button>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-[#0a0a0a] border border-indigo-500/20 dark:border-white/[0.05] rounded-[3rem] p-10 shadow-xl dark:shadow-2xl space-y-10">
                        <h3 className="text-xl font-black text-black dark:text-white uppercase italic tracking-tight flex items-center gap-4">
                            <Key className="w-6 h-6 text-amber-500" />
                            Protocole de Sécurité
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-zinc-600 dark:text-zinc-600 uppercase tracking-[0.3em] px-1">Nouvelle Clé d'Accès</label>
                                <Input type="password" placeholder="••••••••••••" className="h-16 bg-zinc-50 dark:bg-white/[0.02] border-indigo-500/10 dark:border-white/[0.05] rounded-2xl px-6 font-bold text-black dark:text-white focus:ring-4 focus:ring-amber-500/10 transition-all" />
                            </div>
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-zinc-600 dark:text-zinc-600 uppercase tracking-[0.3em] px-1">Confirmer Clé</label>
                                <Input type="password" placeholder="••••••••••••" className="h-16 bg-zinc-50 dark:bg-white/[0.02] border-indigo-500/10 dark:border-white/[0.05] rounded-2xl px-6 font-bold text-black dark:text-white focus:ring-4 focus:ring-amber-500/10 transition-all" />
                            </div>
                        </div>

                        <div className="pt-6">
                            <Button className="h-16 px-10 bg-amber-500 hover:bg-amber-600 text-black rounded-[2rem] font-black text-[11px] uppercase tracking-[0.3em] flex items-center gap-4 shadow-xl shadow-amber-500/20 active:scale-95 transition-all">
                                <ShieldAlert className="w-5 h-5" />
                                Mettre à Jour Sécurité
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Status Column */}
                <div className="space-y-8">
                    <div className="bg-indigo-600 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:scale-110 transition-transform duration-700">
                            <Cpu className="w-24 h-24" />
                        </div>
                        <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-200 mb-6">Autorisations Niveau 10</h4>
                        <div className="space-y-4">
                            {["Kernel Access", "Database Mirror", "License Control", "Global Logs"].map((perm, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <ShieldCheck className="w-4 h-4 text-white" />
                                    <span className="text-sm font-black italic uppercase tracking-tight">{perm}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <Button
                        onClick={logout}
                        variant="outline"
                        className="w-full h-24 rounded-[2.5rem] border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 text-rose-500 font-black text-[11px] uppercase tracking-[0.4em] flex items-center justify-center gap-4 group transition-all"
                    >
                        <LogOut className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                        Abandonner Session
                    </Button>
                </div>
            </div>
        </div>
    );
}
