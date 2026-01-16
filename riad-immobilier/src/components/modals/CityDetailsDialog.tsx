import React, { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { systemApi, Immobiliere } from "@/services/SystemService";
import { Building2, Mail, Phone, Calendar, Users, ShieldCheck, ShieldAlert, MoreVertical, Key, ExternalLink, Zap, Map, MapPin } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CityDetailsDialogProps {
    isOpen: boolean;
    onClose: () => void;
    ville: { id: number; nom: string } | null;
}

export function CityDetailsDialog({ isOpen, onClose, ville }: CityDetailsDialogProps) {
    const [immobilieres, setImmobilieres] = useState<Immobiliere[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && ville) {
            fetchImmobiliereForCity();
        }
    }, [isOpen, ville]);

    const fetchImmobiliereForCity = async () => {
        setLoading(true);
        try {
            const allImmos = await systemApi.getImmobilieres();
            // Filter by city client-side for now
            const filtered = allImmos.filter(immo => immo.ville_id === ville?.id);
            setImmobilieres(filtered);
        } catch (error) {
            toast.error("Impossible de charger les unités pour cette ville.");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (immo: Immobiliere) => {
        const newStatus = immo.statut === 'actif' ? 'blocké' : 'actif';
        if (!confirm(`Confirmer la modification du protocole d'accès pour ${immo.nom} ?`)) return;

        try {
            await systemApi.updateImmobiliere(immo.id, { statut: newStatus });
            toast.success(`Statut mis à jour.`);
            fetchImmobiliereForCity();
        } catch (error) {
            toast.error("Erreur lors de la mise à jour.");
        }
    };

    // Reuse other handlers if needed...

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[800px] bg-zinc-50 dark:bg-[#0a0a0a] border-zinc-200 dark:border-white/10 p-0 overflow-hidden rounded-[2.5rem] max-h-[85vh] overflow-y-auto">
                <div className="p-8 space-y-8">
                    <DialogHeader>
                        <DialogTitle className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight uppercase flex items-center gap-4">
                            <MapPin className="h-8 w-8 text-indigo-500" />
                            {ville?.nom || "Zone"}
                        </DialogTitle>
                    </DialogHeader>

                    {loading ? (
                        <div className="py-20 text-center">
                            <Zap className="h-10 w-10 text-indigo-500 animate-spin mx-auto mb-4" />
                            <p className="text-zinc-400 font-bold animate-pulse">Scanning Sector...</p>
                        </div>
                    ) : immobilieres.length === 0 ? (
                        <div className="py-20 text-center bg-white dark:bg-white/5 rounded-[2rem] border border-dashed border-zinc-200 dark:border-white/10">
                            <Building2 className="h-12 w-12 text-zinc-300 dark:text-zinc-600 mx-auto mb-4" />
                            <p className="text-zinc-400 font-bold uppercase tracking-widest">Aucune agence déployée ici</p>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {immobilieres.map((immo) => (
                                <div key={immo.id} className="group relative bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/[0.05] p-4 rounded-[2rem] hover:border-indigo-500/30 transition-all">
                                    <div className="flex flex-col sm:flex-row gap-6 items-center">
                                        <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center shrink-0">
                                            {immo.logo ? (
                                                <img src={immo.logo} alt={immo.nom} className="w-full h-full object-cover rounded-2xl" />
                                            ) : (
                                                <Building2 className="h-6 w-6 text-zinc-400" />
                                            )}
                                        </div>

                                        <div className="flex-1 text-center sm:text-left space-y-1">
                                            <h4 className="text-lg font-black text-zinc-900 dark:text-white">{immo.nom}</h4>
                                            <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
                                                <div className="flex items-center gap-2 text-zinc-400 text-xs font-bold">
                                                    <Mail className="h-3 w-3" /> {immo.email}
                                                </div>
                                                {immo.commune && (
                                                    <div className="flex items-center gap-2 text-indigo-500 text-xs font-bold uppercase">
                                                        <MapPin className="h-3 w-3" /> {immo.commune.nom}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <div className={cn(
                                                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                                immo.statut === 'actif' ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"
                                            )}>
                                                {immo.statut}
                                            </div>

                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button size="icon" variant="ghost" className="rounded-xl">
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="rounded-2xl">
                                                    <DropdownMenuItem onClick={() => handleToggleStatus(immo)}>
                                                        {immo.statut === 'actif' ? 'Révoquer' : 'Activer'}
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
