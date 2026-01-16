import React, { useState, useEffect } from "react";
import {
    Globe,
    Plus,
    Search,
    Building,
    ChevronRight,
    Navigation,
    Layers,
    Map,
    Zap
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { systemApi } from "@/services/SystemService";
import { CityDetailsDialog } from "@/components/modals/CityDetailsDialog";

export default function SystemGeography() {
    const [villes, setVilles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCity, setSelectedCity] = useState<any | null>(null);

    useEffect(() => {
        fetchGeography();
    }, []);

    const fetchGeography = async () => {
        setLoading(true);
        try {
            const data = await systemApi.getGeography();
            setVilles(data);
        } catch (error) {
            toast.error("Échec de la récupération des données géographiques.");
        } finally {
            setLoading(false);
        }
    };

    const filtered = Array.isArray(villes) ? villes.filter(v => v.nom.toLowerCase().includes(searchTerm.toLowerCase())) : [];

    const totalCommunes = Array.isArray(villes) ? villes.reduce((sum, v) => sum + (v.communes_count || 0), 0) : 0;
    const totalAgences = Array.isArray(villes) ? villes.reduce((sum, v) => sum + (v.immobilieres_count || 0), 0) : 0;
    const avgAgencesPerCity = Array.isArray(villes) && villes.length > 0 ? (totalAgences / villes.length).toFixed(1) : "0";

    return (
        <div className="space-y-16 animate-in fade-in duration-1000">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pt-10">
                <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full backdrop-blur-md">
                        <Map className="w-3 h-3 text-indigo-600 dark:text-blue-400" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-blue-200">Base de Données Géographique</span>
                    </div>
                    <h1 className="text-6xl lg:text-7xl font-black text-black dark:text-white tracking-tighter uppercase italic leading-none">
                        Territoire<span className="text-indigo-500 not-italic">.</span>
                    </h1>
                    <p className="text-zinc-600 dark:text-zinc-500 font-bold max-w-2xl text-sm uppercase tracking-widest pl-2 border-l-2 border-indigo-500/30">
                        Cartographie des zones d'opérations et gestion des localités supportées par le réseau <span className="text-black dark:text-white">NestGuard</span>.
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <Button
                        onClick={fetchGeography}
                        variant="outline"
                        className="h-14 w-14 rounded-2xl border-indigo-500/20 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/5 transition-all text-black dark:text-white"
                    >
                        <Zap className={cn("h-5 w-5 text-indigo-500", loading && "animate-spin")} />
                    </Button>
                    <Button className="h-14 px-8 rounded-2xl bg-indigo-600 dark:bg-white text-white dark:text-black hover:bg-indigo-700 dark:hover:bg-zinc-200 font-black text-[11px] uppercase tracking-widest active:scale-95 transition-all shadow-xl gap-3">
                        <Plus className="w-4 h-4 stroke-[3]" />
                        Nouvelle Ville
                    </Button>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {[
                    { label: "Villes Actives", value: villes.length.toString(), icon: Map },
                    { label: "Communes Répertoriées", value: totalCommunes.toString(), icon: Navigation },
                    { label: "Agences Déployées", value: totalAgences.toString(), icon: Building },
                    { label: "Agences par Zone", value: avgAgencesPerCity, icon: Layers }
                ].map((stat, i) => (
                    <div key={i} className="p-8 bg-white dark:bg-[#0a0a0a] border border-indigo-500/20 dark:border-white/[0.05] rounded-[2.5rem] flex items-center gap-6 shadow-sm dark:shadow-none">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
                            <stat.icon className="h-5 w-5 text-indigo-600 dark:text-indigo-500" />
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-zinc-600 dark:text-zinc-500 uppercase tracking-widest">{stat.label}</p>
                            <p className="text-2xl font-black text-black dark:text-white mt-1 italic tracking-tight">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex items-center gap-4">
                <div className="relative group w-full max-w-md">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-700 group-focus-within:text-indigo-500 transition-colors" />
                    <Input
                        placeholder="Rechercher un territoire..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="h-14 bg-white dark:bg-[#0a0a0a] border-indigo-500/20 dark:border-white/[0.05] rounded-2xl pl-14 text-sm font-bold text-black dark:text-white transition-all focus:ring-indigo-500/20 placeholder:text-zinc-400 dark:placeholder:text-zinc-800 shadow-sm"
                    />
                </div>
            </div>

            {/* Geography Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {loading ? (
                    [1, 2, 3, 4].map(i => (
                        <div key={i} className="h-48 bg-zinc-100 dark:bg-white/[0.02] border border-zinc-200 dark:border-white/[0.05] rounded-[3rem] animate-pulse" />
                    ))
                ) : filtered.length === 0 ? (
                    <div className="col-span-full py-24 text-center bg-zinc-50 dark:bg-white/[0.02] border border-dashed border-zinc-200 dark:border-white/[0.05] rounded-[3rem]">
                        <Globe className="h-12 w-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4 opacity-20" />
                        <p className="text-sm font-black text-zinc-400 dark:text-zinc-600 uppercase tracking-widest">Aucun territoire détecté</p>
                    </div>
                ) : filtered.map((ville) => (
                    <div key={ville.id} onClick={() => setSelectedCity(ville)} className="group relative bg-white dark:bg-[#0a0a0a] border border-indigo-500/20 dark:border-white/[0.05] rounded-[3rem] p-8 hover:border-indigo-500/50 transition-all duration-500 shadow-sm hover:shadow-xl dark:shadow-none flex flex-col items-center text-center cursor-pointer">
                        <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
                            <Globe className="w-24 h-24" />
                        </div>

                        <div className="w-20 h-20 rounded-[2rem] bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 shadow-lg shadow-indigo-500/5">
                            <Map className="h-8 w-8 text-indigo-600 dark:text-indigo-500" />
                        </div>

                        <h3 className="text-2xl font-black text-black dark:text-white tracking-tight uppercase italic mb-2">{ville.nom}</h3>
                        <p className="text-zinc-600 dark:text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-1">{ville.communes_count || 0} Communes</p>
                        <p className="text-indigo-600 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-6">{ville.immobilieres_count || 0} Agences Actives</p>

                        <Button variant="ghost" className="w-full h-12 rounded-2xl bg-zinc-50 dark:bg-white/[0.02] border border-zinc-100 dark:border-white/[0.05] hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-500 font-black text-[10px] uppercase tracking-widest transition-all gap-2 group/btn shadow-sm text-zinc-600 dark:text-zinc-400">
                            Explorer le secteur
                            <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                        </Button>
                    </div>
                ))}
            </div>

            <CityDetailsDialog
                isOpen={!!selectedCity}
                onClose={() => setSelectedCity(null)}
                ville={selectedCity}
            />
        </div>
    );
}
