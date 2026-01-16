import React, { useState, useEffect } from "react";
import { systemApi } from "@/services/SystemService";
import { User } from "@/services/PersonnelService";
import {
    Users,
    Search,
    ShieldCheck,
    Mail,
    Calendar,
    MoreHorizontal,
    Plus,
    Key,
    UserX,
    Cpu,
    Zap
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function SystemAdmins() {
    const [admins, setAdmins] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchAdmins();
    }, []);

    const fetchAdmins = async () => {
        try {
            const data = await systemApi.getSystemAdmins();
            setAdmins(data);
        } catch (error) {
            toast.error("Interruption lors de la récupération des opérateurs.");
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (admin: User) => {
        try {
            await systemApi.resetAdminPassword(admin.id);
            toast.success(`Nouveau protocole d'accès envoyé à ${admin.nom_complet}.`);
        } catch (error) {
            toast.error("Erreur lors de la réinitialisation.");
        }
    };

    const filtered = admins.filter(admin =>
        admin.nom_complet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {/* Header Section with Massive Title */}
            <div className="relative">
                <div className="absolute -top-10 -left-10 opacity-[0.03] text-[10vw] font-black text-black dark:text-white pointer-events-none select-none tracking-tighter leading-none -z-10">
                    OPERATORS
                </div>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-10">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full backdrop-blur-md">
                            <ShieldCheck className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-300">Niveau d'Accès : Alpha-1</span>
                        </div>
                        <h1 className="text-7xl font-black text-black dark:text-white tracking-tighter uppercase italic leading-none">
                            Opérateurs<span className="text-indigo-500 not-italic">.</span>
                        </h1>
                        <p className="text-zinc-600 dark:text-zinc-500 font-bold max-w-xl text-sm uppercase tracking-widest pl-2 border-l-2 border-indigo-500/30">
                            Unités de maintenance et administrateurs du cœur système <span className="text-black dark:text-white">NestGuard</span>.
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" />
                            <Input
                                placeholder="Rechercher un opérateur..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-[300px] h-14 bg-white dark:bg-[#0a0a0a] border-indigo-500/20 dark:border-white/[0.05] rounded-2xl pl-12 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all font-bold placeholder:text-zinc-400 dark:placeholder:text-zinc-800 text-black dark:text-white"
                            />
                        </div>
                        <Button className="h-14 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-[11px] uppercase tracking-widest active:scale-95 transition-all shadow-xl shadow-indigo-600/20 gap-3">
                            <Plus className="w-4 h-4 stroke-[3]" />
                            Initialiser Unité
                        </Button>
                    </div>
                </div>
            </div>

            {/* Admin Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    [1, 2, 3].map(i => (
                        <div key={i} className="h-72 bg-white/[0.02] border border-white/[0.05] rounded-[3rem] animate-pulse" />
                    ))
                ) : filtered.length > 0 ? (
                    filtered.map((admin) => (
                        <div key={admin.id} className="group relative bg-white dark:bg-[#0a0a0a] border border-indigo-500/20 dark:border-white/[0.05] rounded-[3rem] p-10 hover:border-indigo-500/50 transition-all duration-500 shadow-xl dark:shadow-2xl overflow-hidden flex flex-col">
                            {/* Decorative Elements */}
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/5 blur-[50px] group-hover:bg-indigo-500/10 transition-colors" />

                            <div className="flex items-center gap-6 mb-10 relative z-10">
                                <div className="relative">
                                    <div className="w-20 h-20 rounded-[1.75rem] bg-indigo-500/10 border-2 border-indigo-500/20 flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform duration-500">
                                        <Users className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                                    </div>
                                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-emerald-500 border-[3px] border-white dark:border-black flex items-center justify-center">
                                        <Zap className="w-3 h-3 text-white dark:text-black fill-current" />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-2xl font-black text-black dark:text-white tracking-tight uppercase italic">{admin.nom_complet}</h3>
                                    <div className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(79,70,229,0.8)]" />
                                        <p className="text-indigo-600 dark:text-indigo-400 text-[9px] font-black uppercase tracking-[0.2em]">Core Administrator</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 relative z-10 font-bold mb-10">
                                <div className="flex items-center gap-4 text-zinc-600 dark:text-zinc-500 hover:text-indigo-600 dark:hover:text-white transition-colors cursor-pointer group/item">
                                    <Mail className="w-4 h-4 group-hover/item:text-indigo-600 dark:group-hover/item:text-indigo-400 transition-colors" />
                                    <span className="text-xs tracking-wide">{admin.email}</span>
                                </div>
                                <div className="flex items-center gap-4 text-zinc-600 dark:text-zinc-500">
                                    <Calendar className="w-4 h-4" />
                                    <span className="text-xs tracking-wide">Inscrit le {new Date(admin.created_at || '').toLocaleDateString()}</span>
                                </div>
                            </div>

                            <div className="mt-auto pt-6 border-t border-indigo-500/10 dark:border-white/[0.03] flex items-center justify-between relative z-10">
                                <div className="flex items-center gap-2 px-4 py-2 bg-zinc-50 dark:bg-white/[0.03] border border-indigo-500/10 dark:border-white/[0.05] rounded-xl text-[9px] font-black text-zinc-600 uppercase tracking-widest">
                                    <Cpu className="w-3.5 h-3.5" />
                                    NodeID: {admin.id.toString().padStart(3, '0')}
                                </div>

                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-12 w-12 rounded-2xl hover:bg-zinc-50 dark:hover:bg-white/[0.03] text-zinc-600 dark:text-zinc-600 hover:text-black dark:hover:text-white transition-all">
                                            <MoreHorizontal className="w-6 h-6" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="w-64 bg-white dark:bg-zinc-950 border-indigo-500/10 dark:border-zinc-800 rounded-2xl p-2 shadow-2xl">
                                        <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-zinc-500 px-3 py-2">Directive Opérateur</DropdownMenuLabel>
                                        <DropdownMenuSeparator className="bg-zinc-100 dark:bg-zinc-900" />
                                        <DropdownMenuItem
                                            onClick={() => handleResetPassword(admin)}
                                            className="rounded-xl focus:bg-indigo-50 dark:focus:bg-white/5 focus:text-indigo-600 dark:focus:text-white p-3 font-bold text-xs gap-3"
                                        >
                                            <Key className="w-4 h-4 text-indigo-500 dark:text-indigo-400" /> Reset Security Key
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator className="bg-zinc-100 dark:bg-zinc-900" />
                                        <DropdownMenuItem className="rounded-xl focus:bg-rose-500/10 focus:text-rose-500 p-3 font-bold text-xs gap-3">
                                            <UserX className="w-4 h-4" /> Révoquer Accès
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full h-80 flex flex-col items-center justify-center bg-white dark:bg-[#0a0a0a] border border-dashed border-indigo-500/20 dark:border-white/10 rounded-[4rem] animate-pulse">
                        <Users className="w-12 h-12 text-zinc-300 dark:text-zinc-800 mb-4" />
                        <p className="text-zinc-400 dark:text-zinc-600 font-black uppercase tracking-[0.3em]">Aucun administrateur système détecté.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
