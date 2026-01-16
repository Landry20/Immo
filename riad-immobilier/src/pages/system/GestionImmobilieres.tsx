import React, { useState, useEffect } from "react";
import { systemApi, Immobiliere } from "@/services/SystemService";
import { Button } from "@/components/ui/button";
import { Plus, Edit2, ShieldAlert, Search, Building2, Calendar, Mail, Phone, MoreVertical, Users, ShieldCheck, Zap, Map, Trash2, MailWarning, RefreshCw, Archive, X } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { AddImmobiliereDialog } from "@/components/modals/AddImmobiliereDialog";
import { SendWarningDialog } from "@/components/modals/SendWarningDialog";
import { CreateAdminDialog } from "@/components/modals/CreateAdminDialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { geographyApi, Ville, Commune } from "@/services/GeographyService";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Rocket } from "lucide-react"; // Re-importing Rocket as it was used

export default function GestionImmobilieres() {
    const [immobilieres, setImmobilieres] = useState<Immobiliere[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Geography & Filtering
    const [villes, setVilles] = useState<Ville[]>([]);
    const [communes, setCommunes] = useState<Commune[]>([]);
    const [selectedVille, setSelectedVille] = useState<string>("all");
    const [selectedCommune, setSelectedCommune] = useState<string>("all");

    // Dialog States
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isWarningDialogOpen, setIsWarningDialogOpen] = useState(false);
    const [isAdminCreateDialogOpen, setIsAdminCreateDialogOpen] = useState(false);
    const [selectedImmo, setSelectedImmo] = useState<Immobiliere | null>(null);

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        if (selectedVille !== "all") {
            const ville = villes.find(v => v.id.toString() === selectedVille);
            if (ville) {
                geographyApi.getCommunes(ville.id).then(setCommunes);
            } else {
                setCommunes([]);
            }
        } else {
            setCommunes([]);
        }
        setSelectedCommune("all"); // Reset commune when ville changes
    }, [selectedVille]);

    const fetchInitialData = async () => {
        setLoading(true);
        try {
            const [immos, villesData] = await Promise.all([
                systemApi.getImmobilieres(),
                geographyApi.getVilles()
            ]);
            setImmobilieres(immos);
            setVilles(villesData);
        } catch (error) {
            toast.error("Échec de la synchronisation.");
        } finally {
            setLoading(false);
        }
    };

    const fetchImmobilieres = async () => {
        // Silent refresh
        try {
            const data = await systemApi.getImmobilieres();
            setImmobilieres(data);
        } catch (error) {
            console.error(error);
        }
    };

    // --- Action Handlers ---

    const handleEdit = (immo: Immobiliere) => {
        setSelectedImmo(immo);
        setIsAddDialogOpen(true);
    };

    const handleOpenWarning = (immo: Immobiliere) => {
        setSelectedImmo(immo);
        setIsWarningDialogOpen(true);
    };

    const handleOpenCreateAdmin = (immo: Immobiliere) => {
        setSelectedImmo(immo);
        setIsAdminCreateDialogOpen(true);
    };

    const handleConfirmWarning = async (type: string) => {
        if (!selectedImmo) return;
        try {
            await systemApi.sendWarning(selectedImmo.id, type);
            toast.success("Avertissement envoyé avec succès.");
            setIsWarningDialogOpen(false);
        } catch (error) {
            toast.error("Échec de l'envoi.");
        }
    };

    const handleConfirmCreateAdmin = async (email: string) => {
        if (!selectedImmo) return;
        try {
            await systemApi.createCompanyAdmin(selectedImmo.id, { email, nom_complet: "" }); // Backend handles defaults
            toast.success("Administrateur créé. Accès envoyés par email.");
            fetchImmobilieres();
        } catch (error) {
            toast.error("Erreur création admin.");
            throw error; // Re-throw for dialog to catch
        }
    };

    const handleDeleteAdmin = async (immo: Immobiliere) => {
        if (!confirm(`Supprimer l'accès administrateur pour ${immo.nom} ? Cette action est immédiate.`)) return;

        try {
            await systemApi.deleteCompanyAdmin(immo.id);
            toast.success("Accès administrateur révoqué.");
            fetchImmobilieres();
        } catch (error) {
            toast.error("Erreur lors de la suppression.");
        }
    };

    const handleToggleStatus = async (immo: Immobiliere) => {
        const newStatus = immo.statut === 'actif' ? 'blocké' : 'actif';
        const actionLabel = newStatus === 'actif' ? 'Activation' : 'Archivage';
        if (!confirm(`Confirmer ${actionLabel} pour ${immo.nom} ?`)) return;

        try {
            await systemApi.updateImmobiliere(immo.id, { statut: newStatus });
            toast.success(`Statut : ${newStatus.toUpperCase()}`);
            fetchImmobilieres();
        } catch (error) {
            toast.error("Erreur modification statut.");
        }
    };

    const handleDeleteImmo = async (immo: Immobiliere) => {
        if (immo.statut === 'actif') {
            toast.error("Impossible de supprimer une unité active. Archivez-la d'abord.");
            return;
        }
        if (!confirm(`Supprimer DÉFINITIVEMENT ${immo.nom} ? Irréversible.`)) return;

        try {
            await systemApi.deleteImmobiliere(immo.id);
            toast.success("Unité supprimée.");
            setImmobilieres(prev => prev.filter(i => i.id !== immo.id));
        } catch (error) {
            toast.error("Erreur suppression.");
        }
    };

    const handleCloseDialogs = () => {
        setIsAddDialogOpen(false);
        setIsWarningDialogOpen(false);
        setIsAdminCreateDialogOpen(false);
        setSelectedImmo(null);
    };

    // --- Filtering Logic ---
    const filteredImmos = immobilieres.filter(immo => {
        const matchesSearch = immo.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
            immo.email.toLowerCase().includes(searchTerm.toLowerCase());

        let matchesVille = true;
        if (selectedVille !== "all") {
            matchesVille = immo.ville_id?.toString() === selectedVille;
        }

        let matchesCommune = true;
        // Abidjan Logic: If Ville is Abidjan (check by name "Abidjan" or generic ID logic), require Commune filtering if selected
        // Assuming "Abidjan" might be ID 1 or name "Abidjan". Let's check name for robustness if IDs vary, 
        // OR simpler: just respect the filter if users picked one.
        if (selectedCommune !== "all") {
            matchesCommune = immo.commune_id?.toString() === selectedCommune;
        }

        return matchesSearch && matchesVille && matchesCommune;
    });

    // Check if Abidjan is selected to show Commune filter
    const isAbidjanSelected = villes.find(v => v.id.toString() === selectedVille)?.nom.toLowerCase() === "abidjan";

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header Section */}
            {/* Header Section - Split into two rows for better visibility */}
            <div className="space-y-6">
                {/* Top Row: Title & Actions */}
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
                            <Rocket className="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Node Management</span>
                        </div>
                        <h1 className="text-4xl font-black text-black dark:text-white tracking-tighter lg:text-5xl uppercase">
                            Unités <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">Immobilières</span>
                        </h1>
                    </div>

                    {/* Actions Toolbar - Always Visible */}
                    <div className="flex items-center gap-3">
                        <Button
                            onClick={fetchImmobilieres}
                            variant="outline"
                            className="h-12 px-6 rounded-2xl border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/5 transition-all text-zinc-900 dark:text-white font-bold gap-2"
                        >
                            <RefreshCw className={cn("h-4 w-4 text-indigo-600 dark:text-indigo-400", loading && "animate-spin")} />
                            Actualiser
                        </Button>
                        <Button
                            onClick={() => { setSelectedImmo(null); setIsAddDialogOpen(true); }}
                            className="h-12 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
                        >
                            <Plus className="h-5 w-5 mr-2" />
                            Nouvelle Agence
                        </Button>
                    </div>
                </div>

                {/* Bottom Row: Filters (Separate Container) */}
                <div className="flex flex-col md:flex-row items-center gap-3 bg-white dark:bg-white/[0.02] p-2 rounded-[2rem] border border-zinc-200 dark:border-white/[0.05] shadow-sm">
                    {/* Ville Filter */}
                    <Select value={selectedVille} onValueChange={setSelectedVille}>
                        <SelectTrigger className="w-full md:w-[200px] h-12 rounded-2xl border-transparent bg-zinc-50 dark:bg-white/5 hover:bg-zinc-100 dark:hover:bg-white/10 font-bold transition-all focus:ring-2 focus:ring-indigo-500/20">
                            <SelectValue placeholder="Filtrer par Ville" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl border-zinc-200 dark:border-white/10">
                            <SelectItem value="all" className="font-bold">Toutes Villes</SelectItem>
                            {villes.map(v => (
                                <SelectItem key={v.id} value={v.id.toString()} className="font-medium">{v.nom}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {/* Commune Filter */}
                    {(selectedVille !== "all" && communes.length > 0) && (
                        <Select value={selectedCommune} onValueChange={setSelectedCommune}>
                            <SelectTrigger className={cn(
                                "w-full md:w-[200px] h-12 rounded-2xl bg-zinc-50 dark:bg-white/5 hover:bg-zinc-100 dark:hover:bg-white/10 font-bold transition-all",
                                isAbidjanSelected && selectedCommune === "all" ? "ring-2 ring-indigo-500/50 border-indigo-500" : "border-transparent focus:ring-2 focus:ring-indigo-500/20"
                            )}>
                                <SelectValue placeholder="Choisir Commune" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl border-zinc-200 dark:border-white/10 max-h-[300px]">
                                <SelectItem value="all" className="font-bold">Toutes Communes</SelectItem>
                                {communes.map(c => (
                                    <SelectItem key={c.id} value={c.id.toString()} className="font-medium">{c.nom}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}

                    <div className="h-8 w-px bg-zinc-200 dark:bg-white/10 mx-2 hidden md:block" />

                    {/* Search Input - Expands to fill */}
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                        <input
                            type="text"
                            placeholder="Rechercher une agence, un email, ou un identifiant..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full h-12 bg-zinc-50 dark:bg-white/5 border-transparent focus:bg-white dark:focus:bg-black focus:border-indigo-500 rounded-2xl pl-10 pr-4 font-bold text-sm outline-none transition-all"
                        />
                    </div>

                    {/* Clear Filters Button (conditional) */}
                    {(selectedVille !== "all" || searchTerm) && (
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => { setSearchTerm(""); setSelectedVille("all"); setSelectedCommune("all"); }}
                            className="h-12 w-12 rounded-2xl text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-white/5"
                            title="Réinitialiser les filtres"
                        >
                            <X className="h-5 w-5" />
                        </Button>
                    )}
                </div>
            </div>

            {/* Dialogs */}
            <AddImmobiliereDialog
                isOpen={isAddDialogOpen}
                onClose={handleCloseDialogs}
                onSuccess={fetchImmobilieres}
                immobiliere={selectedImmo}
            />

            <SendWarningDialog
                isOpen={isWarningDialogOpen}
                onClose={handleCloseDialogs}
                onConfirm={handleConfirmWarning}
                agencyName={selectedImmo?.nom || "l'agence"}
            />

            <CreateAdminDialog
                isOpen={isAdminCreateDialogOpen}
                onClose={handleCloseDialogs}
                onConfirm={handleConfirmCreateAdmin}
                agencyName={selectedImmo?.nom || "l'agence"}
                defaultEmail={selectedImmo?.email}
            />

            {/* Main Content Grid */}
            <div className="space-y-4">
                {/* Stats Row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: "Total", value: immobilieres.length, color: "text-indigo-600 dark:text-indigo-400" },
                        { label: "Actifs", value: immobilieres.filter(i => i.statut === 'actif').length, color: "text-emerald-600 dark:text-emerald-400" },
                        { label: "Archivés", value: immobilieres.filter(i => i.statut !== 'actif').length, color: "text-zinc-500" },
                        { label: "Vendus", value: immobilieres.filter(i => i.is_sold).length, color: "text-amber-600 dark:text-amber-400" },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white dark:bg-white/[0.02] border border-zinc-100 dark:border-white/[0.05] p-4 rounded-3xl flex flex-col items-center justify-center text-center">
                            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">{stat.label}</span>
                            <span className={cn("text-2xl font-black tracking-tighter", stat.color)}>{stat.value}</span>
                        </div>
                    ))}
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 gap-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-32 bg-zinc-100 dark:bg-white/[0.02] rounded-[2.5rem] animate-pulse" />
                        ))}
                    </div>
                ) : filteredImmos.length === 0 ? (
                    <div className="py-20 text-center bg-zinc-50 dark:bg-white/[0.01] border border-dashed border-zinc-200 dark:border-white/5 rounded-[3rem]">
                        <Building2 className="mx-auto h-12 w-12 text-zinc-300 dark:text-zinc-700 mb-4" />
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Aucun résultat</h3>
                        <p className="text-zinc-500 text-sm">Ajustez les filtres de recherche.</p>
                        {(selectedVille !== "all" || searchTerm) && (
                            <Button variant="link" onClick={() => { setSearchTerm(""); setSelectedVille("all"); setSelectedCommune("all"); }} className="mt-2 text-indigo-500">
                                Réinitialiser les filtres
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-3">
                        {filteredImmos.map((immo) => {
                            const hasAdmin = immo.users && immo.users.length > 0;
                            return (
                                <div key={immo.id} className="group relative bg-white dark:bg-[#0a0a0a] border border-zinc-100 dark:border-white/[0.05] p-2 rounded-[2.5rem] hover:border-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300">
                                    <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center p-6 bg-zinc-50/50 dark:bg-white/[0.01] rounded-[2rem]">

                                        {/* Logo Block */}
                                        <div className="relative shrink-0">
                                            <div className="w-16 h-16 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-white/10 rounded-2xl flex items-center justify-center overflow-hidden shadow-sm">
                                                {immo.logo ? (
                                                    <img src={immo.logo} alt={immo.nom} className="w-full h-full object-cover" />
                                                ) : (
                                                    <Building2 className="h-6 w-6 text-zinc-300 dark:text-zinc-700" />
                                                )}
                                            </div>
                                            <div className={cn(
                                                "absolute -bottom-1 -right-1 w-6 h-6 rounded-lg border-2 border-white dark:border-[#0a0a0a] flex items-center justify-center shadow-sm",
                                                immo.statut === 'actif' ? "bg-emerald-500" : "bg-zinc-400"
                                            )}>
                                                {immo.statut === 'actif' ? <ShieldCheck className="h-3 w-3 text-white" /> : <Archive className="h-3 w-3 text-white" />}
                                            </div>
                                        </div>

                                        {/* Info Block */}
                                        <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-x-8 gap-y-2">
                                            <div className="col-span-full mb-1 flex items-center gap-3">
                                                <h3 className="text-xl font-black text-zinc-900 dark:text-white truncate">{immo.nom}</h3>
                                                {immo.is_sold && <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-500 text-[10px] font-black uppercase tracking-wide rounded-md">Vendu</span>}
                                            </div>

                                            <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
                                                <Mail className="h-3.5 w-3.5" />
                                                <span className="text-xs font-bold truncate">{immo.email}</span>
                                            </div>

                                            <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
                                                <Map className="h-3.5 w-3.5" />
                                                <span className="text-xs font-bold truncate">
                                                    {immo.ville?.nom || 'N/A'} {immo.commune && `/ ${immo.commune.nom}`}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2 col-span-full xl:col-span-2">
                                                <div className={cn("h-1.5 w-1.5 rounded-full", hasAdmin ? "bg-emerald-500" : "bg-rose-500")} />
                                                <span className={cn("text-xs font-bold", hasAdmin ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>
                                                    {hasAdmin ? "Administrateur Connecté" : "Accès Admin Non Créé"}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-2 ml-auto">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(immo)} className="h-10 w-10 bg-white dark:bg-white/5 rounded-xl text-zinc-400 hover:text-indigo-600 shadow-sm border border-zinc-100 dark:border-white/5">
                                                <Edit2 className="h-4 w-4" />
                                            </Button>

                                            <Button variant="ghost" size="icon" onClick={() => handleOpenWarning(immo)} className="h-10 w-10 bg-white dark:bg-white/5 rounded-xl text-zinc-400 hover:text-amber-600 shadow-sm border border-zinc-100 dark:border-white/5">
                                                <MailWarning className="h-4 w-4" />
                                            </Button>

                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button className="h-10 w-10 bg-zinc-900 dark:bg-white text-white dark:text-black rounded-xl p-0 shadow-lg shadow-zinc-900/10">
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl border-zinc-100 dark:border-white/10 bg-white/50 dark:bg-black/50 backdrop-blur-xl">
                                                    <DropdownMenuLabel className="text-[10px] uppercase font-black tracking-wider text-zinc-400 px-2 py-1">Gestion</DropdownMenuLabel>

                                                    <DropdownMenuItem onClick={() => handleToggleStatus(immo)} className="rounded-xl font-bold cursor-pointer focus:bg-zinc-100 dark:focus:bg-white/10">
                                                        {immo.statut === 'actif' ? 'Archiver (Suspendre)' : 'Activer (Débloquer)'}
                                                    </DropdownMenuItem>

                                                    {immo.statut !== 'actif' && (
                                                        <DropdownMenuItem onClick={() => handleDeleteImmo(immo)} className="rounded-xl font-bold cursor-pointer text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-500/10">
                                                            Supprimer l'Agence
                                                        </DropdownMenuItem>
                                                    )}

                                                    <DropdownMenuSeparator className="bg-zinc-200 dark:bg-white/5" />

                                                    {!hasAdmin ? (
                                                        <DropdownMenuItem onClick={() => handleOpenCreateAdmin(immo)} className="rounded-xl font-bold cursor-pointer text-indigo-600 focus:bg-indigo-50 dark:focus:bg-indigo-500/10">
                                                            Créer Admin
                                                        </DropdownMenuItem>
                                                    ) : (
                                                        <DropdownMenuItem onClick={() => handleDeleteAdmin(immo)} className="rounded-xl font-bold cursor-pointer text-rose-600 focus:bg-rose-50 dark:focus:bg-rose-500/10">
                                                            Supprimer Admin
                                                        </DropdownMenuItem>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
