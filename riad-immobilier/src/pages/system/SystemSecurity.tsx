import React, { useState, useEffect } from "react";
import { systemApi } from "@/services/SystemService";
import {
    ShieldCheck,
    Activity,
    FileText,
    Terminal,
    RefreshCcw,
    Search,
    Filter,
    ArrowRight,
    Lock,
    Cpu,
    Zap,
    AlertTriangle
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SystemSecurity() {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const data = await systemApi.getLogs();
            setLogs(data);
        } catch (error) {
            toast.error("Interruption du flux de sécurité.");
        } finally {
            setLoading(false);
        }
    };

    const filtered = logs.filter(log =>
        log.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-16 animate-in fade-in duration-1000 relative">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-10">
                <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full backdrop-blur-md">
                        <Lock className="w-3 h-3 text-amber-600 dark:text-amber-500" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-600 dark:text-amber-200">Enforcement Level: High</span>
                    </div>
                    <h1 className="text-7xl font-black text-black dark:text-white tracking-tighter uppercase italic leading-none">
                        Sécurité<span className="text-indigo-500 not-italic">.</span>
                    </h1>
                    <p className="text-zinc-600 dark:text-zinc-500 font-bold max-w-2xl text-sm uppercase tracking-widest pl-2 border-l-2 border-indigo-500/30">
                        Surveillance en temps réel de l'intégrité du noyau <span className="text-black dark:text-white">NestGuard</span> et journaux d'audit de sécurité.
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <Button
                        onClick={fetchLogs}
                        variant="outline"
                        className="h-14 px-8 rounded-2xl border-indigo-500/20 dark:border-white/[0.05] bg-white dark:bg-[#0a0a0a] hover:bg-zinc-50 dark:hover:bg-white/5 font-black text-[11px] uppercase tracking-widest transition-all active:scale-95 gap-3 text-black dark:text-white"
                    >
                        <RefreshCcw className={cn("w-4 h-4", loading && "animate-spin")} />
                        Recharger Flux
                    </Button>
                </div>
            </div>

            {/* Performance Hub */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                    { label: "Uptime Protocol", value: "99.98%", icon: Activity, color: "text-emerald-500" },
                    { label: "IP Filtrées", value: "1,242", icon: ShieldCheck, color: "text-indigo-500" },
                    { label: "Temps Réponse", value: "24ms", icon: Zap, color: "text-amber-500" }
                ].map((stat, i) => (
                    <div key={i} className="bg-white dark:bg-[#0a0a0a] border border-indigo-500/20 dark:border-white/[0.05] p-10 rounded-[3rem] shadow-xl dark:shadow-2xl group hover:border-indigo-500/50 dark:hover:border-white/10 transition-all">
                        <div className="flex items-center justify-between mb-8">
                            <stat.icon className={cn("h-8 w-8", stat.color)} />
                            <div className="px-3 py-1 bg-zinc-50 dark:bg-white/5 rounded-full text-[9px] font-black uppercase tracking-widest text-zinc-500 group-hover:text-black dark:group-hover:text-white transition-colors">Stable</div>
                        </div>
                        <h4 className="text-zinc-600 dark:text-zinc-500 text-[10px] font-black uppercase tracking-[0.3em]">{stat.label}</h4>
                        <p className="text-5xl font-black text-black dark:text-white mt-3 tracking-tighter italic">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Terminal View */}
            <div className="bg-white dark:bg-[#050505] border border-indigo-500/20 dark:border-white/[0.05] rounded-[4rem] overflow-hidden shadow-2xl relative">
                {/* Terminal Header */}
                <div className="bg-zinc-50 dark:bg-[#0a0a0a] p-8 border-b border-indigo-500/10 dark:border-white/[0.05] flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Terminal className="w-6 h-6 text-indigo-600 dark:text-indigo-500" />
                        <h3 className="text-xl font-black text-black dark:text-white tracking-tight uppercase italic">Access Audit Logs</h3>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-700 group-focus-within:text-indigo-500 transition-colors" />
                            <Input
                                placeholder="Filtrer les journaux..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-[250px] h-11 bg-white dark:bg-white/[0.02] border-indigo-500/20 dark:border-white/[0.05] rounded-xl pl-12 text-xs font-bold transition-all focus:ring-indigo-500/20 placeholder:text-zinc-400 dark:placeholder:text-zinc-800 text-black dark:text-white"
                            />
                        </div>
                        <Button variant="outline" className="h-11 rounded-xl border-indigo-500/20 dark:border-white/5 text-[10px] font-black uppercase tracking-widest text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/5">
                            <Filter className="w-3.5 h-3.5 mr-2" />
                            Source
                        </Button>
                    </div>
                </div>

                {/* Terminal Content */}
                <div className="p-8 space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar font-mono">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center p-20 text-zinc-800 space-y-4">
                            <Cpu className="w-12 h-12 animate-spin opacity-20" />
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] font-sans">Séquençage des données en cours...</p>
                        </div>
                    ) : filtered.length > 0 ? (
                        filtered.map((log, i) => (
                            <div key={i} className="group flex items-start gap-8 p-6 rounded-[2rem] hover:bg-zinc-50 dark:hover:bg-white/[0.02] transition-colors border border-transparent hover:border-indigo-500/10 dark:hover:border-white/[0.03]">
                                <div className="text-[10px] font-black text-zinc-500 dark:text-zinc-700 uppercase tracking-widest pt-1.5 shrink-0 w-24">
                                    {log.time}
                                </div>
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-center gap-4">
                                        <div className={cn("px-3 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-[0.2em] border shadow-lg shadow-black/5 dark:shadow-black",
                                            log.type === 'creation' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-500' :
                                                log.type === 'user' ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-600 dark:text-indigo-500' :
                                                    'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-500'
                                        )}>
                                            {log.title}
                                        </div>
                                        <div className="h-[1px] flex-1 bg-zinc-100 dark:bg-white/[0.03]" />
                                    </div>
                                    <p className="text-sm font-bold text-zinc-600 dark:text-zinc-400 group-hover:text-black dark:group-hover:text-zinc-200 transition-colors leading-relaxed tracking-wide">
                                        {log.description}
                                    </p>
                                </div>
                                <Button variant="ghost" className="h-10 w-10 p-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ArrowRight className="w-4 h-4 text-zinc-400 dark:text-zinc-600" />
                                </Button>
                            </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center p-32 text-zinc-800 space-y-6">
                            <AlertTriangle className="w-16 h-16 opacity-10" />
                            <p className="text-[11px] font-black uppercase tracking-[0.4em] font-sans">Aucune anomalie détectée sur ce segment.</p>
                        </div>
                    )}
                </div>

                {/* Footer Section */}
                <div className="p-8 bg-zinc-50 dark:bg-[#0a0a0a] border-t border-indigo-500/10 dark:border-white/[0.05] flex items-center justify-between text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500 dark:text-zinc-700">
                    <div className="flex items-center gap-6">
                        <span className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Live Connection
                        </span>
                        <span className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                            Miroir DB Sync
                        </span>
                    </div>
                    <span>Total Logs: {logs.length} UNITÉS</span>
                </div>
            </div>
        </div>
    );
}
