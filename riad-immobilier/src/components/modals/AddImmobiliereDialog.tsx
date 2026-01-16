import React, { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { systemApi } from "@/services/SystemService";
import { toast } from "sonner";
import { Building2, Mail, Phone, Rocket, ShieldCheck, Loader2, MapPin, Navigation, Check, ChevronsUpDown } from "lucide-react";
import { geographyApi, Ville, Commune } from "@/services/GeographyService";
import { cn } from "@/lib/utils";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

interface AddImmobiliereDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    immobiliere?: Immobiliere | null;
}

export function AddImmobiliereDialog({ isOpen, onClose, onSuccess, immobiliere }: AddImmobiliereDialogProps) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        nom: "",
        email: "",
        contact: "",
        is_sold: false,
        ville_id: "",
        commune_id: "",
    });
    const [villes, setVilles] = useState<Ville[]>([]);
    const [communes, setCommunes] = useState<Commune[]>([]);
    const [openVille, setOpenVille] = useState(false);
    const [openCommune, setOpenCommune] = useState(false);

    useEffect(() => {
        if (immobiliere) {
            setFormData({
                nom: immobiliere.nom,
                email: immobiliere.email,
                contact: immobiliere.contact || "",
                is_sold: immobiliere.is_sold,
                ville_id: immobiliere.ville_id ? immobiliere.ville_id.toString() : "",
                commune_id: immobiliere.commune_id ? immobiliere.commune_id.toString() : "",
            });
            if (immobiliere.ville_id) {
                // Pre-fetch communes if ville is set
                handleVilleChange(immobiliere.ville_id.toString(), false);
            }
        } else {
            setFormData({ nom: "", email: "", contact: "", is_sold: false, ville_id: "", commune_id: "" });
        }
    }, [immobiliere, isOpen]);

    useEffect(() => {
        const loadVilles = async () => {
            try {
                const data = await geographyApi.getVilles();
                setVilles(data);
            } catch (error) {
                console.error("Failed to load cities", error);
                toast.error("Impossible de charger la liste des villes.");
            }
        };
        loadVilles();
    }, []);

    const handleVilleChange = async (villeId: string, resetCommune = true) => {
        if (resetCommune) {
            setFormData(prev => ({ ...prev, ville_id: villeId, commune_id: "" }));
        }
        setOpenVille(false);
        try {
            const data = await geographyApi.getCommunes(parseInt(villeId));
            setCommunes(data);
        } catch (error) {
            console.error("Failed to load communes");
        }
    };

    const handleCommuneChange = (communeId: string) => {
        setFormData(prev => ({ ...prev, commune_id: communeId }));
        setOpenCommune(false);
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation logic
        const selectedVille = villes.find(v => v.id.toString() === formData.ville_id);
        const isAbidjan = selectedVille?.nom.toLowerCase() === 'abidjan';

        if (isAbidjan && !formData.commune_id) {
            toast.error("Veuillez sélectionner une commune pour Abidjan.");
            return;
        }

        setLoading(true);
        try {
            const payload = {
                ...formData,
                ville_id: formData.ville_id ? parseInt(formData.ville_id) : undefined,
                commune_id: formData.commune_id ? parseInt(formData.commune_id) : undefined,
            };

            if (immobiliere) {
                await systemApi.updateImmobiliere(immobiliere.id, payload);
                toast.success("Unité mise à jour avec succès.");
            } else {
                // @ts-ignore
                await systemApi.createImmobiliere(payload);
                toast.success("Unité déployée avec succès sur le réseau.");
            }

            onSuccess();
            onClose();
            if (!immobiliere) {
                setFormData({ nom: "", email: "", contact: "", is_sold: false, ville_id: "", commune_id: "" });
            }
        } catch (error) {
            toast.error("Échec de l'opération.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[550px] bg-white dark:bg-[#0a0a0a] border-indigo-500/20 dark:border-white/10 p-0 rounded-[2.5rem] max-h-[85vh] overflow-y-auto w-full">
                <div className="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

                <div className="p-8 space-y-8">
                    <DialogHeader>
                        <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-4">
                            <Rocket className="h-8 w-8 text-indigo-500" />
                        </div>
                        <DialogTitle className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight uppercase">
                            {immobiliere ? "Modifier l'" : "Déployer une "} <span className="text-indigo-500">Unité</span>
                        </DialogTitle>
                        <DialogDescription className="text-zinc-500 font-bold uppercase tracking-widest text-[10px]">
                            {immobiliere ? "Mise à jour des paramètres du nœud sélectionné." : "Initialisation d'un nouveau nœud sur l'infrastructure NestGuard."}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid gap-6">
                            <div className="space-y-3">
                                <Label htmlFor="nom" className="text-[10px] font-black uppercase tracking-widest text-zinc-400 pl-1">Nom de l'Agence</Label>
                                <div className="relative group">
                                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" />
                                    <Input
                                        id="nom"
                                        value={formData.nom}
                                        onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                                        className="h-14 pl-12 bg-zinc-50 dark:bg-zinc-900/50 border-indigo-500/20 dark:border-white/5 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold text-black dark:text-white placeholder:text-zinc-400"
                                        placeholder="EX: ALPHA REAL ESTATE"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-zinc-400 pl-1">Email Réseau</Label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" />
                                        <Input
                                            id="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="h-14 pl-12 bg-zinc-50 dark:bg-zinc-900/50 border-indigo-500/20 dark:border-white/5 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold text-black dark:text-white placeholder:text-zinc-400"
                                            placeholder="contact@agence.com"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <Label htmlFor="contact" className="text-[10px] font-black uppercase tracking-widest text-zinc-400 pl-1">Ligne Sécurisée</Label>
                                    <div className="relative group">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-indigo-500 transition-colors" />
                                        <Input
                                            id="contact"
                                            value={formData.contact}
                                            onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                                            className="h-14 pl-12 bg-zinc-50 dark:bg-zinc-900/50 border-indigo-500/20 dark:border-white/5 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 transition-all font-bold text-black dark:text-white placeholder:text-zinc-400"
                                            placeholder="+225 00 00 00 00"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 pl-1">Ville de rattachement</Label>
                                    <Popover open={openVille} onOpenChange={setOpenVille} modal={true}>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                aria-expanded={openVille}
                                                className="w-full h-14 justify-between bg-zinc-50 dark:bg-zinc-900/50 border-indigo-500/20 dark:border-white/5 rounded-2xl font-bold hover:bg-zinc-100 dark:hover:bg-zinc-900 text-black dark:text-white"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <MapPin className="h-4 w-4 text-zinc-400" />
                                                    {formData.ville_id
                                                        ? villes.find((ville) => ville.id.toString() === formData.ville_id)?.nom
                                                        : "Sélectionner une ville..."}
                                                </div>
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0 rounded-xl z-[100]" align="start">
                                            <Command>
                                                <CommandInput placeholder="Rechercher une ville..." />
                                                <CommandList>
                                                    <CommandEmpty className="py-6 text-center text-sm text-zinc-500">
                                                        Aucune ville trouvée.
                                                    </CommandEmpty>
                                                    <CommandGroup>
                                                        {villes.map((ville) => (
                                                            <CommandItem
                                                                key={ville.id}
                                                                value={ville.nom}
                                                                onSelect={() => handleVilleChange(ville.id.toString())}
                                                                className="cursor-pointer font-medium aria-selected:bg-indigo-500/10 aria-selected:text-indigo-600"
                                                            >
                                                                <Check
                                                                    className={cn(
                                                                        "mr-2 h-4 w-4",
                                                                        formData.ville_id === ville.id.toString() ? "opacity-100 text-indigo-600" : "opacity-0"
                                                                    )}
                                                                />
                                                                {ville.nom}
                                                            </CommandItem>
                                                        ))}
                                                    </CommandGroup>
                                                </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                </div>
                                <div className="space-y-3">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 pl-1">
                                        Commune / Zone {villes.find(v => v.id.toString() === formData.ville_id)?.nom.toLowerCase() === 'abidjan' ? <span className="text-red-500">*</span> : <span className="text-zinc-500 normal-case tracking-normal">(Optionnel)</span>}
                                    </Label>
                                    <Popover open={openCommune} onOpenChange={setOpenCommune} modal={true}>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                aria-expanded={openCommune}
                                                disabled={!formData.ville_id}
                                                className="w-full h-14 justify-between bg-zinc-50 dark:bg-zinc-900/50 border-indigo-500/20 dark:border-white/5 rounded-2xl font-bold hover:bg-zinc-100 dark:hover:bg-zinc-900 text-black dark:text-white"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Navigation className="h-4 w-4 text-zinc-400" />
                                                    {formData.commune_id
                                                        ? communes.find((commune) => commune.id.toString() === formData.commune_id)?.nom
                                                        : "Sélectionner une commune..."}
                                                </div>
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0 rounded-xl z-[100]" align="start">
                                            <Command>
                                                <CommandInput placeholder="Rechercher une commune..." />
                                                <CommandList>
                                                    <CommandEmpty className="py-6 text-center text-sm text-zinc-500">
                                                        Aucune commune trouvée.
                                                    </CommandEmpty>
                                                    <CommandGroup>
                                                        {communes.map((commune) => (
                                                            <CommandItem
                                                                key={commune.id}
                                                                value={commune.nom}
                                                                onSelect={() => handleCommuneChange(commune.id.toString())}
                                                                className="cursor-pointer font-medium aria-selected:bg-indigo-500/10 aria-selected:text-indigo-600"
                                                            >
                                                                <Check
                                                                    className={cn(
                                                                        "mr-2 h-4 w-4",
                                                                        formData.commune_id === commune.id.toString() ? "opacity-100 text-indigo-600" : "opacity-0"
                                                                    )}
                                                                />
                                                                {commune.nom}
                                                            </CommandItem>
                                                        ))}
                                                    </CommandGroup>
                                                </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-between group cursor-pointer transition-all hover:bg-indigo-500/15"
                            onClick={() => setFormData({ ...formData, is_sold: !formData.is_sold })}>
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${formData.is_sold ? "bg-indigo-600 text-white shadow-lg" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400"}`}>
                                    <ShieldCheck className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-tight">Licence Pro Illimitée</p>
                                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Actuellement: {formData.is_sold ? "Actif" : "Inactif"}</p>
                                </div>
                            </div>
                            <div className={`w-12 h-6 rounded-full transition-all relative ${formData.is_sold ? "bg-indigo-600" : "bg-zinc-200 dark:bg-zinc-800"}`}>
                                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${formData.is_sold ? "left-7 shadow-md" : "left-1"}`} />
                            </div>
                        </div>

                        <Button
                            disabled={loading}
                            className="w-full h-16 bg-zinc-900 dark:bg-white text-white dark:text-black hover:bg-zinc-800 dark:hover:bg-zinc-200 font-black rounded-2xl transition-all active:scale-95 shadow-2xl gap-3 text-sm uppercase tracking-widest"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    Initialisation...
                                </>
                            ) : (
                                immobiliere ? "Confirmer les Modifications" : "Confirmer le Déploiement"
                            )}
                        </Button>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}
