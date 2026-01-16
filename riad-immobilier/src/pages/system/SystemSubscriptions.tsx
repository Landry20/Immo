import React, { useState, useEffect } from "react";
import { systemApi, Immobiliere } from "@/services/SystemService";
import { geographyApi, Ville } from "@/services/GeographyService";
import {
    CreditCard,
    Search,
    Calendar,
    Clock,
    CheckCircle2,
    AlertCircle,
    ArrowUpRight,
    Filter,
    MoreHorizontal,
    ShoppingBag,
    History,
    Building2,
    MapPin,
    XCircle,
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
    DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";

export default function SystemSubscriptions() {
    const [immobilieres, setImmobilieres] = useState<Immobiliere[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [villes, setVilles] = useState<Ville[]>([]);
    const [selectedVille, setSelectedVille] = useState<string | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [immoData, villesData] = await Promise.all([
                systemApi.getImmobilieres(),
                geographyApi.getVilles()
            ]);
            setImmobilieres(immoData);
            setVilles(villesData);
        } catch (error) {
            toast.error("Échec de la synchronisation des données.");
        } finally {
            setLoading(false);
        }
    };

    const filtered = immobilieres.filter(immo => {
        const matchesSearch = immo.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
            immo.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesVille = selectedVille ? immo.ville_id?.toString() === selectedVille : true;

        return matchesSearch && matchesVille;
    });

    const getRemainingDays = (date: string | null) => {
        if (!date) return null;
        const diff = new Date(date).getTime() - new Date().getTime();
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    };

    return (
        <div className="space-y-12 animate-in fade-in duration-700">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full backdrop-blur-md">
                        <CreditCard className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-zinc-400">Flux de Revenus & Licences</span>
                    </div>
                    <h1 className="text-6xl font-black text-black dark:text-white tracking-tighter uppercase italic leading-none">
                        Abonnements<span className="text-indigo-500 not-italic">.</span>
                    </h1>
                    <p className="text-zinc-600 dark:text-zinc-500 font-bold max-w-xl text-sm uppercase tracking-widest pl-2 border-l-2 border-indigo-500/30">
                        Gestion des cycles de vie des licences agences et surveillance des expirations.
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 dark:text-zinc-600 group-focus-within:text-indigo-500 transition-colors" />
                        <Input
                            placeholder="Rechercher une licence..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-[300px] h-14 bg-white dark:bg-[#0a0a0a] border-indigo-500/20 dark:border-white/[0.05] rounded-2xl pl-12 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all font-bold placeholder:text-zinc-400 dark:placeholder:text-zinc-800 text-black dark:text-white"
                        />
                    </div>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className={cn(
                                "h-14 px-6 rounded-2xl border-indigo-500/20 dark:border-white/[0.05] bg-white dark:bg-[#0a0a0a] hover:bg-zinc-50 dark:hover:bg-white/5 transition-all font-bold gap-2",
                                selectedVille && "bg-indigo-50 border-indigo-500 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
                            )}>
                                <Filter className="w-5 h-5" />
                                {selectedVille ? villes.find(v => v.id.toString() === selectedVille)?.nom : "Filtrer par Ville"}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56 bg-white dark:bg-[#0a0a0a] border-zinc-200 dark:border-white/[0.08] p-2 rounded-2xl backdrop-blur-3xl shadow-2xl max-h-[400px] overflow-y-auto">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-zinc-400 px-2 py-2">Zones Géographiques</DropdownMenuLabel>
                            {selectedVille && (
                                <DropdownMenuItem onClick={() => setSelectedVille(null)} className="flex items-center gap-2 p-2 focus:bg-rose-50 text-rose-500 cursor-pointer rounded-xl font-bold mb-2">
                                    <XCircle className="h-4 w-4" />
                                    Effacer le filtre
                                </DropdownMenuItem>
                            )}
                            {villes.map((ville) => (
                                <DropdownMenuItem
                                    key={ville.id}
                                    onClick={() => setSelectedVille(ville.id.toString())}
                                    className={cn(
                                        "flex items-center gap-2 p-2 focus:bg-indigo-50 dark:focus:bg-white/5 cursor-pointer rounded-xl font-bold transition-colors",
                                        selectedVille === ville.id.toString() && "bg-indigo-500/10 text-indigo-600"
                                    )}
                                >
                                    <MapPin className="h-4 w-4 text-zinc-400" />
                                    {ville.nom}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Subscriptions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    [1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="h-64 bg-white/[0.02] border border-white/[0.05] rounded-[2.5rem] animate-pulse" />
                    ))
                ) : filtered.length > 0 ? (
                    filtered.map((immo) => {
                        const daysLeft = getRemainingDays(immo.expires_at);
                        const isExpired = daysLeft !== null && daysLeft <= 0;
                        const isNearExpiry = daysLeft !== null && daysLeft > 0 && daysLeft <= 7;

                        return (
                            <div key={immo.id} className="group relative bg-white dark:bg-[#0a0a0a] border border-indigo-500/20 dark:border-white/[0.05] rounded-[3rem] p-8 hover:border-indigo-500/50 transition-all duration-500 shadow-xl dark:shadow-2xl overflow-hidden flex flex-col">
                                {/* Expiry Status Badge */}
                                <div className="absolute top-8 right-8">
                                    {immo.is_sold ? (
                                        <div className="px-4 py-1.5 bg-indigo-500 text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-[0_0_20px_rgba(79,70,229,0.4)]">
                                            Vendu (Pro)
                                        </div>
                                    ) : isExpired ? (
                                        <div className="px-4 py-1.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-500 text-[9px] font-black uppercase tracking-widest rounded-full animate-pulse">
                                            Expiré
                                        </div>
                                    ) : (
                                        <div className={cn(
                                            "px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-full border",
                                            isNearExpiry
                                                ? "bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-500"
                                                : "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-500"
                                        )}>
                                            {daysLeft} Jours restants
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-5 mb-8">
                                    <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-500/5 dark:bg-white/[0.03] border border-indigo-500/10 dark:border-white/[0.05] flex items-center justify-center overflow-hidden p-2 group-hover:scale-110 transition-transform duration-500">
                                        {immo.logo ? (
                                            <img src={immo.logo} alt={immo.nom} className="w-full h-full object-contain" />
                                        ) : (
                                            <Building2 className="w-8 h-8 text-black dark:text-zinc-700" />
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-black dark:text-white tracking-tight uppercase italic">{immo.nom}</h3>
                                        <div className="flex flex-col gap-1">
                                            <p className="text-zinc-600 dark:text-zinc-500 text-[10px] font-bold uppercase tracking-widest">{immo.email}</p>
                                            {immo.ville && (
                                                <div className="flex items-center gap-1 text-indigo-500 text-[10px] font-black uppercase tracking-widest">
                                                    <MapPin className="w-3 h-3" />
                                                    {immo.ville.nom}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4 mt-auto">
                                    <div className="p-5 bg-zinc-50 dark:bg-white/[0.02] border border-indigo-500/10 dark:border-white/[0.03] rounded-2xl flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Calendar className="w-4 h-4 text-zinc-600" />
                                            <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Expiration</span>
                                        </div>
                                        <span className="text-xs font-black text-black dark:text-white tracking-widest">
                                            {immo.expires_at ? new Date(immo.expires_at).toLocaleDateString() : 'N/A'}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <Button className="flex-1 h-12 bg-black dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-black/5 dark:shadow-white/5 transition-all">
                                            <History className="w-3.5 h-3.5 mr-2" />
                                            Prolonger
                                        </Button>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="outline" className="h-12 w-12 rounded-2xl border-indigo-500/20 dark:border-white/[0.05] bg-white dark:bg-[#0a0a0a] hover:bg-zinc-50 dark:hover:bg-white/5 transition-all">
                                                    <MoreHorizontal className="w-5 h-5 text-zinc-500" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent className="w-56 bg-white dark:bg-[#0a0a0a] border-zinc-200 dark:border-white/[0.08] rounded-2xl p-2 shadow-2xl backdrop-blur-xl">
                                                <DropdownMenuLabel className="text-[10px] font-black uppercase tracking-widest text-zinc-500 px-3 py-2">Opérations Licence</DropdownMenuLabel>
                                                <DropdownMenuSeparator className="bg-zinc-100 dark:bg-zinc-900" />
                                                <DropdownMenuItem className="rounded-xl focus:bg-indigo-50 dark:focus:bg-white/5 focus:text-indigo-600 dark:focus:text-white p-3 font-bold text-xs gap-3 cursor-pointer">
                                                    <ShoppingBag className="w-4 h-4 text-indigo-500 dark:text-indigo-400" /> Conversion Vente Directe
                                                </DropdownMenuItem>
                                                <DropdownMenuItem className="rounded-xl focus:bg-rose-500/10 focus:text-rose-600 dark:focus:text-rose-500 p-3 font-bold text-xs gap-3 cursor-pointer">
                                                    <AlertCircle className="w-4 h-4" /> Suspendre Licence
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="col-span-full h-80 flex flex-col items-center justify-center bg-white dark:bg-[#0a0a0a] border border-dashed border-indigo-500/20 dark:border-white/10 rounded-[4rem]">
                        <CreditCard className="w-12 h-12 text-zinc-300 dark:text-zinc-800 mb-4" />
                        <p className="text-zinc-400 dark:text-zinc-600 font-black uppercase tracking-[0.3em]">Aucun abonnement actif trouvé.</p>
                        {selectedVille && (
                            <Button variant="link" onClick={() => setSelectedVille(null)} className="text-indigo-500 font-bold">Effacer le filtre</Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}


