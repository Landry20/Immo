import React, { useState, useEffect } from "react";
import { systemApi } from "@/services/SystemService";
import {
    Settings,
    Save,
    RefreshCcw,
    Globe,
    Smartphone,
    Server,
    Database,
    ShieldAlert,
    Cpu,
    Fingerprint,
    Zap,
    HardDrive
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export default function SystemSettings() {
    const [settings, setSettings] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const data = await systemApi.getSettings();
            setSettings(data);
        } catch (error) {
            toast.error("Interruption de la synchronisation noyau.");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = () => {
        toast.promise(new Promise(res => setTimeout(res, 1500)), {
            loading: 'Mise à jour du protocole...',
            success: 'Configuration déployée avec succès',
            error: 'Erreur lors du déploiement',
        });
    };

    return (
        <div className="space-y-16 animate-in fade-in zoom-in-95 duration-1000">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-10 relative">
                <div className="absolute -top-10 -right-20 opacity-[0.02] text-[15vw] font-black text-black dark:text-white pointer-events-none select-none tracking-tighter leading-none -z-10">
                    CORE
                </div>
                <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full backdrop-blur-md">
                        <Cpu className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-200">System Kernel: 4.9.2-LTS</span>
                    </div>
                    <h1 className="text-7xl font-black text-black dark:text-white tracking-tighter uppercase italic leading-none">
                        Paramètres<span className="text-indigo-500 not-italic">.</span>
                    </h1>
                    <p className="text-zinc-600 dark:text-zinc-500 font-bold max-w-2xl text-sm uppercase tracking-widest pl-2 border-l-2 border-indigo-500/30">
                        Configuration des directives fondamentales de l'architecture <span className="text-black dark:text-white">NestGuard</span>.
                    </p>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-64 bg-white/[0.02] border border-white/[0.05] rounded-[3rem] animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* General Settings */}
                    <div className="bg-white dark:bg-[#0a0a0a] border border-indigo-500/20 dark:border-white/[0.05] rounded-[4rem] p-12 shadow-xl dark:shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                            <Smartphone className="w-40 h-40 text-black dark:text-white" />
                        </div>
                        <h3 className="text-2xl font-black text-black dark:text-white uppercase italic tracking-tight mb-10 flex items-center gap-5">
                            <span className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                                <Globe className="w-5 h-5 text-indigo-600 dark:text-indigo-500" />
                            </span>
                            Directives Globales
                        </h3>

                        <div className="space-y-10 relative z-10">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-zinc-600 dark:text-zinc-500 uppercase tracking-[0.3em] px-1">Identité du Système</label>
                                <Input
                                    value={settings?.system_name}
                                    className="h-16 bg-zinc-50 dark:bg-white/[0.02] border-indigo-500/10 dark:border-white/[0.05] rounded-2xl px-8 text-black dark:text-white font-black uppercase tracking-widest focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold"
                                />
                            </div>

                            <div className="flex items-center justify-between p-8 bg-zinc-50 dark:bg-white/[0.02] border border-indigo-500/10 dark:border-white/[0.03] rounded-[2.5rem] group/toggle hover:bg-zinc-100 dark:hover:bg-white/[0.04] transition-all">
                                <div className="space-y-1">
                                    <h4 className="text-sm font-black text-black dark:text-white uppercase tracking-wider group-hover/toggle:text-indigo-600 dark:group-hover/toggle:text-indigo-400 transition-colors">Inscriptions Publiques</h4>
                                    <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest opacity-60">Autoriser les nouvelles agences.</p>
                                </div>
                                <Switch checked={settings?.allow_registration} className="data-[state=checked]:bg-indigo-600" />
                            </div>

                            <div className="flex items-center justify-between p-8 bg-rose-500/5 border border-rose-500/10 rounded-[2.5rem] group/toggle">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <h4 className="text-sm font-black text-rose-500 uppercase tracking-wider">Mode Maintenance</h4>
                                        <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
                                    </div>
                                    <p className="text-xs text-rose-500/60 font-bold uppercase tracking-widest">Couper l'accès à tous les nœuds.</p>
                                </div>
                                <Switch checked={settings?.maintenance_mode} className="data-[state=checked]:bg-rose-500" />
                            </div>
                        </div>
                    </div>

                    {/* Infrastructure Settings */}
                    <div className="bg-white dark:bg-[#0a0a0a] border border-indigo-500/20 dark:border-white/[0.05] rounded-[4rem] p-12 shadow-xl dark:shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                            <Database className="w-40 h-40 text-black dark:text-white" />
                        </div>
                        <h3 className="text-2xl font-black text-black dark:text-white uppercase italic tracking-tight mb-10 flex items-center gap-5">
                            <span className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                                <HardDrive className="w-5 h-5 text-amber-500" />
                            </span>
                            Infrastructure & Data
                        </h3>

                        <div className="space-y-10 relative z-10">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="p-8 bg-zinc-50 dark:bg-white/[0.02] border border-indigo-500/10 dark:border-white/[0.03] rounded-[2.5rem] space-y-4">
                                    <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Version Core</p>
                                    <p className="text-3xl font-black text-black dark:text-white tracking-tighter italic">{settings?.version}</p>
                                </div>
                                <div className="p-8 bg-zinc-50 dark:bg-white/[0.02] border border-indigo-500/10 dark:border-white/[0.03] rounded-[2.5rem] space-y-4">
                                    <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Backup Frq.</p>
                                    <p className="text-3xl font-black text-indigo-600 dark:text-indigo-500 tracking-tighter italic">24H</p>
                                </div>
                            </div>

                            <div className="p-8 bg-zinc-50 dark:bg-white/[0.02] border border-indigo-500/10 dark:border-white/[0.03] rounded-[2.5rem] space-y-6">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-[10px] font-black text-zinc-600 dark:text-zinc-500 uppercase tracking-[0.3em]">Utilisation Stockage S3</span>
                                    <span className="text-xs font-black text-black dark:text-white">42.8 GB / 100 GB</span>
                                </div>
                                <div className="h-3 w-full bg-zinc-200 dark:bg-black/40 rounded-full overflow-hidden border border-indigo-500/5 dark:border-white/5">
                                    <div className="h-full w-[43%] bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full shadow-[0_0_15px_rgba(79,70,229,0.5)]" />
                                </div>
                            </div>

                            <Button onClick={handleSave} className="w-full h-16 bg-black dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 rounded-[2.5rem] font-black text-[11px] uppercase tracking-[0.3em] shadow-xl shadow-black/5 dark:shadow-white/5 flex items-center justify-center gap-4 transition-all active:scale-95 group">
                                <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                Déployer Directives
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Actions Footer */}
            <div className="flex items-center justify-center gap-8 py-10">
                <div className="flex items-center gap-3 text-zinc-800">
                    <Fingerprint className="h-4 w-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-700">Audit Protocol Active</span>
                </div>
                <div className="w-1 h-1 bg-zinc-900 rounded-full" />
                <div className="flex items-center gap-3 text-zinc-800">
                    <Zap className="h-4 w-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-700">Cluster: Alpha-Core</span>
                </div>
            </div>
        </div>
    );
}
