import React, { useState, useEffect } from "react";
import { systemApi, SystemStats } from "@/services/SystemService";
import {
    Building2,
    Users,
    CreditCard,
    TrendingUp,
    Activity,
    ShieldCheck,
    ArrowUpRight,
    ArrowDownRight,
    Zap,
    Globe,
    Cpu,
    Lock
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function SystemDashboard() {
    const [stats, setStats] = useState<SystemStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const data = await systemApi.getStats();
            setStats(data);
        } catch (error) {
            toast.error("Interruption lors de la récupération des rapports.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-40 bg-white/[0.02] border border-white/[0.05] rounded-[2rem] animate-pulse" />
                ))}
            </div>
        );
    }

    const statCards = [
        {
            title: "Nœuds Déployés",
            value: stats?.total_immobilieres || 0,
            icon: Cpu,
            trend: "+12% global",
            trendType: "up",
            color: "text-indigo-600 dark:text-indigo-400",
            bg: "bg-indigo-500/10 shadow-lg dark:shadow-[0_0_20px_rgba(79,70,229,0.2)]"
        },
        {
            title: "Administrateurs Agences",
            value: stats?.total_company_admins || 0,
            icon: ShieldCheck,
            trend: "Opérateurs certifiés",
            trendType: "up",
            color: "text-blue-600 dark:text-blue-400",
            bg: "bg-blue-500/10 shadow-lg dark:shadow-[0_0_20px_rgba(59,130,246,0.2)]"
        },
        {
            title: "Utilisateurs Plateforme",
            value: stats?.total_platform_users || 0,
            icon: Users,
            trend: "Identités actives",
            trendType: "up",
            color: "text-emerald-600 dark:text-emerald-400",
            bg: "bg-emerald-500/10 shadow-lg dark:shadow-[0_0_20px_rgba(16,185,129,0.2)]"
        },
        {
            title: "Uptime Protocol",
            value: "99.9%",
            icon: Activity,
            trend: "Stable",
            trendType: "up",
            color: "text-amber-600 dark:text-amber-400",
            bg: "bg-amber-500/10 shadow-lg dark:shadow-[0_0_20px_rgba(245,158,11,0.2)]"
        }
    ];

    return (
        <div className="space-y-16 animate-in fade-in zoom-in-95 duration-1000 relative">
            {/* Massive Background Branding */}
            <div className="absolute top-0 right-0 opacity-[0.03] dark:opacity-[0.03] text-[15vw] font-black text-zinc-900 dark:text-white pointer-events-none select-none tracking-tighter leading-none -z-10 overflow-hidden h-40 uppercase">
                Monitoring
            </div>

            {/* Hero Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-10">
                <div className="space-y-4 text-center md:text-left">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full backdrop-blur-md">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                        <span className="text-[11px] font-black uppercase tracking-[0.3em] text-indigo-600 dark:text-indigo-200">System Integration Level: 100%</span>
                    </div>
                    <h1 className="text-6xl lg:text-8xl font-black text-black dark:text-white tracking-[8px] lg:tracking-[12px] uppercase leading-none italic">
                        NEXUS<span className="text-indigo-500 not-italic">.</span>
                    </h1>
                    <p className="text-zinc-600 dark:text-zinc-500 font-bold max-w-2xl text-base lg:text-lg uppercase tracking-widest pl-2 border-l-2 border-indigo-500/30">
                        Terminal de contrôle central de l'architecture <span className="text-black dark:text-white">NestGuard</span>.
                    </p>
                </div>

                <Button
                    onClick={fetchStats}
                    className="h-14 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-[11px] uppercase tracking-widest active:scale-95 transition-all shadow-xl shadow-indigo-600/20 gap-3"
                >
                    <Activity className={cn("w-4 h-4", loading && "animate-spin")} />
                    Actualiser les données
                </Button>
            </div>

            {/* Metrics Cluster */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {statCards.map((card, idx) => (
                    <div key={idx} className="group relative bg-white dark:bg-[#0a0a0a] border border-indigo-500/20 dark:border-white/[0.05] p-10 rounded-[3rem] hover:border-indigo-500/50 transition-all duration-500 overflow-hidden shadow-xl dark:shadow-2xl">
                        <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity rotate-12 scale-150">
                            <card.icon className="h-32 w-32 text-black dark:text-white" />
                        </div>

                        <div className="flex items-start justify-between relative z-10">
                            <div className={cn("p-5 rounded-2xl transition-transform duration-500 group-hover:scale-110", card.bg, card.color)}>
                                <card.icon className="h-7 w-7 stroke-[2.5]" />
                            </div>
                            <div className={cn(
                                "flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl backdrop-blur-md",
                                card.trendType === 'up' ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 border border-emerald-500/20" : "bg-rose-500/10 text-rose-600 dark:text-rose-500 border border-rose-500/20"
                            )}>
                                {card.trendType === 'up' ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                                {card.trend}
                            </div>
                        </div>

                        <div className="mt-10 relative z-10">
                            <h3 className="text-zinc-600 dark:text-zinc-500 text-[11px] font-black uppercase tracking-[0.3em]">{card.title}</h3>
                            <p className="text-5xl font-black text-black dark:text-white mt-3 tracking-tighter italic">{card.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Analytical Core */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Security Matrix */}
                <div className="lg:col-span-2 bg-white dark:bg-[#0a0a0a] border border-indigo-500/20 dark:border-white/[0.05] rounded-[4rem] p-12 relative overflow-hidden group shadow-xl dark:shadow-2xl">
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 blur-[150px] pointer-events-none" />
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12 relative z-10">
                        <div>
                            <h3 className="text-3xl font-black text-black dark:text-white tracking-tight flex items-center gap-5">
                                <Lock className="h-8 w-8 text-indigo-600 dark:text-indigo-500" />
                                Matrice d'Activités
                            </h3>
                            <p className="text-zinc-600 dark:text-zinc-500 text-sm font-bold mt-2 uppercase tracking-widest opacity-60">Historique des flux d'événements entrants du réseau.</p>
                        </div>
                        <Button variant="outline" className="h-12 px-8 rounded-2xl border-indigo-500/20 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/5 text-black dark:text-white text-[10px] font-black uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95 shadow-lg shadow-indigo-500/5">
                            Interroger les logs
                        </Button>
                    </div>

                    <div className="space-y-5 relative z-10">
                        {stats?.recent_activities?.length ? stats.recent_activities.map((log: any, i: number) => (
                            <div key={i} className="flex items-center gap-8 p-6 rounded-[2rem] bg-zinc-50 dark:bg-white/[0.02] border border-indigo-500/10 dark:border-white/[0.03] hover:bg-white/10 dark:hover:bg-white/[0.04] transition-all cursor-crosshair group/item hover:border-indigo-500/20 shadow-sm dark:shadow-lg">
                                <div className={cn("w-3 h-3 rounded-full shrink-0 animate-pulse border-2 border-zinc-200 dark:border-white/10 shadow-[0_0_10px_currentColor]", log.color.replace('text-', 'bg-'))} />
                                <div className="flex-1">
                                    <div className="flex items-center gap-3">
                                        <p className="text-sm font-black text-black dark:text-white group-hover/item:text-indigo-600 dark:group-hover/item:text-indigo-400 transition-colors uppercase tracking-wider">{log.title}</p>
                                        <span className="px-2 py-0.5 rounded-md bg-zinc-200/50 dark:bg-white/5 text-[9px] font-black text-zinc-500 uppercase">{log.type}</span>
                                    </div>
                                    <p className="text-xs text-zinc-500 font-bold mt-1 tracking-wide">{log.description}</p>
                                </div>
                                <span className="text-[10px] font-black text-zinc-600 dark:text-zinc-600 uppercase tracking-widest">{log.time}</span>
                            </div>
                        )) : (
                            <div className="flex flex-col items-center justify-center p-20 text-zinc-700">
                                <Activity className="h-12 w-12 mb-4 opacity-10 animate-pulse" />
                                <p className="text-[10px] font-black uppercase tracking-[0.3em]">Aucune activité détectée.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Resource Allocation */}
                <div className="bg-indigo-600 dark:bg-indigo-600 rounded-[4rem] p-12 text-white relative overflow-hidden shadow-[0_40px_80px_-15px_rgba(79,70,229,0.4)] transition-transform duration-700 hover:scale-[1.01]">
                    <div className="absolute top-0 right-0 p-10 opacity-20">
                        <Globe className="h-40 w-40 animate-[spin_30s_linear_infinite]" />
                    </div>

                    <div className="relative z-10">
                        <h3 className="text-3xl font-black tracking-tight mb-3 italic">Répartition Réseau</h3>
                        <p className="text-indigo-200 text-sm font-bold mb-12 uppercase tracking-widest opacity-80 pl-1 border-l-2 border-white/20">Cycle d'allocation des licences.</p>
                    </div>

                    <div className="space-y-10 relative z-10">
                        {[
                            { name: "Licences Pro", value: stats?.subscription_distribution?.pro || 0, color: "bg-white", total: stats?.total_immobilieres || 1 },
                            { name: "Abonnements", value: stats?.subscription_distribution?.monthly || 0, color: "bg-indigo-200", total: stats?.total_immobilieres || 1 },
                            { name: "Evaluations", value: stats?.subscription_distribution?.trial || 0, color: "bg-indigo-400", total: stats?.total_immobilieres || 1 }
                        ].map((node, i) => {
                            const percentage = Math.round((node.value / node.total) * 100) || 0;
                            return (
                                <div key={i} className="space-y-4">
                                    <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-[0.3em]">
                                        <span className="flex items-center gap-2">
                                            <div className={cn("w-2 h-2 rounded-full shadow-[0_0_8px_white]", node.color)} />
                                            {node.name}
                                        </span>
                                        <span className="text-white bg-white/10 px-2 py-0.5 rounded-md">{percentage}%</span>
                                    </div>
                                    <div className="h-3 w-full bg-black/20 rounded-full overflow-hidden border border-white/10">
                                        <div
                                            className={cn("h-full rounded-full shadow-[0_0_15px_rgba(255,255,255,0.4)] transition-all duration-1000", node.color)}
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-16 p-8 bg-black/20 rounded-[2.5rem] backdrop-blur-3xl border border-white/10 relative z-10 group cursor-none">
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-100 mb-3 opacity-60">Latence du Segment Alpha</p>
                        <div className="flex items-baseline gap-3">
                            <span className="text-5xl font-black tracking-tighter group-hover:text-amber-300 transition-colors italic">0.8ms</span>
                            <span className="text-[10px] font-black text-indigo-200 tracking-widest">REAL-TIME</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
