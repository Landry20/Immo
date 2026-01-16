import { useState, useEffect, useMemo } from "react";
import { Plus, Search, FileText, RefreshCw, Edit, Trash2, Loader2, Home, User, ClipboardCheck, ArrowRight, Download, Camera, Image as ImageIcon, X, Check, Calculator, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { etatsDesLieuxApi } from "@/services/EtatDesLieuxService";
import { locationsApi } from "@/services/LocationService";
import { logementsApi } from "@/services/LogementService";
import { lokatairesApi } from "@/services/LokataireService";
import type { EtatDesLieux } from "@/services/EtatDesLieuxService";
import type { Location } from "@/services/LocationService";
import type { Logement } from "@/services/LogementService";
import type { Lokataire } from "@/services/LokataireService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";

export default function EtatDesLieux() {
    const [open, setOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedEDL, setSelectedEDL] = useState<EtatDesLieux | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    // States for form
    const [selectedLokataireId, setSelectedLokataireId] = useState<string>("null");
    const [lokataireComboOpen, setLokataireComboOpen] = useState(false);
    const [type, setType] = useState<'entree' | 'sortie'>('entree');
    const [items, setItems] = useState<Array<{ piece: string; etat: string; commentaire?: string; prix_arrangement?: number; images: string[] }>>([]);
    const [cautionRemboursee, setCautionRemboursee] = useState(false);

    const queryClient = useQueryClient();

    // Queries
    const { data: etats = [], isLoading: isLoadingEtats } = useQuery({
        queryKey: ['etats-des-lieux'],
        queryFn: () => etatsDesLieuxApi.getAll(),
    });

    const { data: lokataires = [] } = useQuery({
        queryKey: ['lokataires'],
        queryFn: () => lokatairesApi.getAll(),
    });

    const { data: locations = [] } = useQuery({
        queryKey: ['locations'],
        queryFn: () => locationsApi.getAll(),
    });

    const activeLocation = useMemo(() => {
        if (selectedLokataireId === "null") return null;
        return locations.find(l => l.locataire_id.toString() === selectedLokataireId && l.statut === 'actif');
    }, [selectedLokataireId, locations]);

    const cautionAmount = useMemo(() => {
        if (!activeLocation || !activeLocation.logement) return 0;
        return activeLocation.montant_loyer * (activeLocation.logement.mois_caution || 0);
    }, [activeLocation]);

    const totalReparations = useMemo(() => {
        return items.reduce((sum, item) => sum + (item.prix_arrangement || 0), 0);
    }, [items]);

    const resteAPayer = useMemo(() => {
        if (cautionRemboursee) return totalReparations;
        return totalReparations - cautionAmount;
    }, [totalReparations, cautionAmount, cautionRemboursee]);

    // Mutations
    const createMutation = useMutation({
        mutationFn: etatsDesLieuxApi.create,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['etats-des-lieux'] });
            toast({ title: "État des lieux enregistré", description: "L'état des lieux a été créé avec succès." });

            // Auto download PDF
            if (data.etat && data.etat.id) {
                etatsDesLieuxApi.exportPdf(data.etat.id);
            }

            setOpen(false);
            resetForm();
        },
        onError: (error: any) => {
            toast({
                title: "Erreur",
                description: error.response?.data?.message || "Impossible d'enregistrer l'état des lieux",
                variant: "destructive",
            });
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => etatsDesLieuxApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['etats-des-lieux'] });
            toast({ title: "État des lieux modifié", description: "L'état des lieux a été mis à jour." });
            setEditOpen(false);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: etatsDesLieuxApi.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['etats-des-lieux'] });
            toast({ title: "État des lieux supprimé", description: "L'élément a été supprimé." });
            setDeleteOpen(false);
        },
    });

    const resetForm = () => {
        setSelectedLokataireId("null");
        setType('entree');
        setItems([]);
        setCautionRemboursee(false);
    };

    const addItem = () => {
        setItems([...items, { piece: "", etat: "Bon état", commentaire: "", prix_arrangement: 0, images: [] }]);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: string, value: any) => {
        const newItems = [...items];
        (newItems[index] as any)[field] = value;
        setItems(newItems);
    };

    const handleAddImage = (index: number) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = 'image/*';
        input.onchange = (e: any) => {
            const files = Array.from(e.target.files);
            const newImages = [...items[index].images];

            files.forEach((file: any) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    newImages.push(reader.result as string);
                    updateItem(index, 'images', [...newImages]);
                };
                reader.readAsDataURL(file);
            });
        };
        input.click();
    };

    const removeImage = (itemIndex: number, imgIndex: number) => {
        const newImages = items[itemIndex].images.filter((_, i) => i !== imgIndex);
        updateItem(itemIndex, 'images', newImages);
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (selectedLokataireId === "null") {
            toast({ title: "Sélection requise", description: "Veuillez sélectionner un locataire.", variant: "destructive" });
            return;
        }

        if (!activeLocation) {
            toast({ title: "Contrat introuvable", description: "Ce locataire n'a pas de contrat de location actif.", variant: "destructive" });
            return;
        }

        const formData = new FormData(e.currentTarget);
        const payload = {
            location_id: activeLocation.id,
            logement_id: activeLocation.logement_id,
            lokataire_id: activeLocation.locataire_id,
            type,
            date_constat: formData.get('date_constat') as string,
            commentaire: formData.get('commentaire') as string,
            montant_total_reparation: totalReparations,
            caution_remboursee: cautionRemboursee,
            reste_a_payer: resteAPayer,
            items: items.map(item => ({
                ...item,
                // On peut envoyer les images en base64 ici ou gérer un upload séparé. 
                // Pour l'instant on les laisse dans le JSON items.
            })),
        };

        createMutation.mutate(payload);
    };

    const filteredEtats = etats.filter(e => {
        const search = searchTerm.toLowerCase();
        return (
            e.logement?.titre.toLowerCase().includes(search) ||
            e.locataire?.nom_complet.toLowerCase().includes(search) ||
            e.type.toLowerCase().includes(search)
        );
    });

    if (isLoadingEtats) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">États des Lieux</h1>
                    <p className="text-muted-foreground mt-1">
                        Gérez les inspections d'entrée et de sortie des logements
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['etats-des-lieux'] })} variant="outline" className="gap-2">
                        <RefreshCw className="h-4 w-4" />
                        Actualiser
                    </Button>
                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button className="gap-2">
                                <Plus className="h-4 w-4" />
                                Nouvelle inspection
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[800px] max-h-[95vh] overflow-y-auto p-0 border-none shadow-2xl rounded-2xl">
                            <form onSubmit={handleSubmit}>
                                <div className="p-6 space-y-6">
                                    <DialogHeader>
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-primary/10 rounded-xl">
                                                <ClipboardCheck className="h-6 w-6 text-primary" />
                                            </div>
                                            <div>
                                                <DialogTitle className="text-2xl">Nouvel État des Lieux</DialogTitle>
                                                <DialogDescription>
                                                    Enregistrez les détails de l'inspection d'entrée ou de sortie.
                                                </DialogDescription>
                                            </div>
                                        </div>
                                    </DialogHeader>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <Label className="text-sm font-semibold flex items-center gap-2">
                                                <User className="h-4 w-4 text-primary" />
                                                Locataire en recherche
                                            </Label>
                                            <Popover open={lokataireComboOpen} onOpenChange={setLokataireComboOpen}>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        variant="outline"
                                                        role="combobox"
                                                        aria-expanded={lokataireComboOpen}
                                                        className="w-full justify-between rounded-xl h-11 border-muted-foreground/20 hover:border-primary/50 transition-all font-normal"
                                                    >
                                                        {selectedLokataireId !== "null"
                                                            ? lokataires.find((l) => l.id.toString() === selectedLokataireId)?.nom_complet
                                                            : "Sélectionner un locataire..."}
                                                        <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 rounded-xl shadow-xl border-muted-foreground/10">
                                                    <Command className="rounded-xl">
                                                        <CommandInput placeholder="Rechercher par nom..." className="h-11" />
                                                        <CommandList>
                                                            <CommandEmpty>Aucun locataire trouvé.</CommandEmpty>
                                                            <CommandGroup>
                                                                {lokataires.map((l) => (
                                                                    <CommandItem
                                                                        key={l.id}
                                                                        value={l.nom_complet}
                                                                        onSelect={() => {
                                                                            setSelectedLokataireId(l.id.toString());
                                                                            setLokataireComboOpen(false);
                                                                        }}
                                                                        className="flex items-center gap-2 cursor-pointer py-3"
                                                                    >
                                                                        <Check
                                                                            className={cn(
                                                                                "mr-2 h-4 w-4 text-primary",
                                                                                selectedLokataireId === l.id.toString() ? "opacity-100" : "opacity-0"
                                                                            )}
                                                                        />
                                                                        <div className="flex flex-col">
                                                                            <span className="font-medium">{l.nom_complet}</span>
                                                                            <span className="text-xs text-muted-foreground">{l.contact}</span>
                                                                        </div>
                                                                    </CommandItem>
                                                                ))}
                                                            </CommandGroup>
                                                        </CommandList>
                                                    </Command>
                                                </PopoverContent>
                                            </Popover>
                                        </div>

                                        <div className="space-y-3">
                                            <Label className="text-sm font-semibold flex items-center gap-2">
                                                <ArrowRight className="h-4 w-4 text-primary" />
                                                Type d'inspection
                                            </Label>
                                            <div className="flex gap-2 p-1 bg-muted/50 rounded-xl">
                                                <Button
                                                    type="button"
                                                    variant={type === 'entree' ? 'default' : 'ghost'}
                                                    className={cn(
                                                        "flex-1 rounded-lg h-9 transition-all",
                                                        type === 'entree' ? "shadow-sm" : "hover:bg-background/50"
                                                    )}
                                                    onClick={() => setType('entree')}
                                                >
                                                    Entrée
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant={type === 'sortie' ? 'default' : 'ghost'}
                                                    className={cn(
                                                        "flex-1 rounded-lg h-9 transition-all",
                                                        type === 'sortie' ? "shadow-sm" : "hover:bg-background/50"
                                                    )}
                                                    onClick={() => setType('sortie')}
                                                >
                                                    Sortie
                                                </Button>
                                            </div>
                                        </div>
                                    </div>

                                    {activeLocation && (
                                        <Card className="bg-primary/5 border-primary/20 rounded-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
                                            <CardContent className="p-4">
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Logement</Label>
                                                        <p className="font-semibold text-sm flex items-center gap-1.5 line-clamp-1">
                                                            <Home className="h-3.5 w-3.5 text-primary" />
                                                            {activeLocation.logement?.titre}
                                                        </p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Propriétaire</Label>
                                                        <p className="font-semibold text-sm flex items-center gap-1.5 line-clamp-1 text-primary">
                                                            {activeLocation.logement?.proprietaire?.nom_complet || 'N/A'}
                                                        </p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Loyer Mensuel</Label>
                                                        <p className="font-bold text-sm text-foreground">
                                                            {activeLocation.montant_loyer.toLocaleString()} F
                                                        </p>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Caution État</Label>
                                                        <p className="font-bold text-sm text-primary">
                                                            {cautionAmount.toLocaleString()} F
                                                        </p>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <Label htmlFor="date_constat" className="text-sm font-semibold">Date du constat</Label>
                                            <Input name="date_constat" type="date" required defaultValue={new Date().toISOString().split('T')[0]} className="rounded-xl h-11" />
                                        </div>
                                        <div className="space-y-3">
                                            <Label htmlFor="commentaire" className="text-sm font-semibold">Commentaire général</Label>
                                            <Input name="commentaire" placeholder="Observations globales..." className="rounded-xl h-11" />
                                        </div>
                                    </div>

                                    <div className="space-y-4 pt-4 border-t">
                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <Label className="text-lg font-bold">Détails des pièces</Label>
                                                <p className="text-sm text-muted-foreground italic">Listez les dégâts ou états par pièce.</p>
                                            </div>
                                            <Button type="button" variant="outline" size="sm" onClick={addItem} className="rounded-xl border-primary text-primary hover:bg-primary/5 h-10 px-4 gap-2">
                                                <Plus className="h-4 w-4" />
                                                Ajouter une pièce
                                            </Button>
                                        </div>

                                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                            {items.map((item, index) => (
                                                <Card key={index} className="border-muted-foreground/10 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden">
                                                    <CardContent className="p-4 space-y-4">
                                                        <div className="flex flex-col md:flex-row gap-3">
                                                            <div className="flex-1 space-y-1.5">
                                                                <Input
                                                                    placeholder="Nom de la pièce..."
                                                                    value={item.piece}
                                                                    onChange={(e) => updateItem(index, 'piece', e.target.value)}
                                                                    className="rounded-xl font-medium border-muted-foreground/20 focus-visible:ring-primary h-11"
                                                                />
                                                            </div>
                                                            <div className="w-full md:w-44 space-y-1.5">
                                                                <Select value={item.etat} onValueChange={(v) => updateItem(index, 'etat', v)}>
                                                                    <SelectTrigger className="rounded-xl h-11 border-muted-foreground/20">
                                                                        <SelectValue />
                                                                    </SelectTrigger>
                                                                    <SelectContent className="rounded-xl">
                                                                        <SelectItem value="Neuf">Neuf</SelectItem>
                                                                        <SelectItem value="Bon état">Bon état</SelectItem>
                                                                        <SelectItem value="État d'usage">État d'usage</SelectItem>
                                                                        <SelectItem value="À réparer" className="text-orange-600 font-semibold">À réparer</SelectItem>
                                                                        <SelectItem value="Mauvais état" className="text-destructive font-bold">Mauvais état</SelectItem>
                                                                    </SelectContent>
                                                                </Select>
                                                            </div>
                                                            <div className="w-full md:w-40 space-y-1.5">
                                                                <div className="relative">
                                                                    <Input
                                                                        type="number"
                                                                        placeholder="Prix (F)"
                                                                        value={item.prix_arrangement || ""}
                                                                        onChange={(e) => updateItem(index, 'prix_arrangement', parseFloat(e.target.value) || 0)}
                                                                        className="rounded-xl h-11 pr-7 border-muted-foreground/20 text-right font-semibold"
                                                                    />
                                                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-bold">F</span>
                                                                </div>
                                                            </div>
                                                            <Button type="button" variant="ghost" size="icon" onClick={() => removeItem(index)} className="h-11 w-11 rounded-xl text-destructive hover:bg-destructive/10">
                                                                <Trash2 className="h-5 w-5" />
                                                            </Button>
                                                        </div>

                                                        <Input
                                                            placeholder="Observations détaillées..."
                                                            value={item.commentaire}
                                                            onChange={(e) => updateItem(index, 'commentaire', e.target.value)}
                                                            className="rounded-xl border-dashed h-10"
                                                        />

                                                        <div className="flex flex-wrap gap-2 items-center min-h-12 border rounded-xl p-2 bg-muted/20 border-dashed">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handleAddImage(index)}
                                                                className="h-10 w-10 rounded-lg shrink-0 border-primary/30 text-primary hover:bg-primary/5 p-0"
                                                            >
                                                                <Camera className="h-5 w-5" />
                                                            </Button>
                                                            {item.images.map((img, imgIdx) => (
                                                                <div key={imgIdx} className="relative group rounded-lg overflow-hidden border border-muted-foreground/10 bg-white">
                                                                    <img src={img} alt="Aperçu" className="h-10 w-10 object-cover" />
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => removeImage(index, imgIdx)}
                                                                        className="absolute -top-1 -right-1 bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                                                    >
                                                                        <X className="h-3 w-3" />
                                                                    </button>
                                                                </div>
                                                            ))}
                                                            {item.images.length === 0 && (
                                                                <span className="text-xs text-muted-foreground flex items-center gap-1.5 px-2">
                                                                    <ImageIcon className="h-3.5 w-3.5" />
                                                                    Aucune image ajoutée
                                                                </span>
                                                            )}
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            ))}
                                            {items.length === 0 && (
                                                <div className="text-center py-12 bg-muted/20 rounded-2xl border-2 border-dashed border-muted text-muted-foreground flex flex-col items-center gap-3">
                                                    <div className="p-3 bg-muted rounded-full">
                                                        <AlertCircle className="h-6 w-6 text-muted-foreground/50" />
                                                    </div>
                                                    <p className="italic font-medium">Aucune pièce inspectée. Commencez par en ajouter une.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {type === 'sortie' && activeLocation && (
                                        <div className="pt-6 border-t space-y-4 bg-muted/10 -mx-6 px-6 pb-6">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <Calculator className="h-5 w-5 text-primary" />
                                                    <Label className="text-lg font-bold">Récapitulatif Financier</Label>
                                                </div>
                                                <div className="flex items-center gap-2 bg-background border rounded-xl px-4 py-2 shadow-sm">
                                                    <Checkbox
                                                        id="cautionRemboursee"
                                                        checked={cautionRemboursee}
                                                        onCheckedChange={(v) => setCautionRemboursee(!!v)}
                                                        className="rounded-md"
                                                    />
                                                    <Label htmlFor="cautionRemboursee" className="text-sm font-semibold cursor-pointer">
                                                        Caution déjà remboursée ?
                                                    </Label>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                <div className="bg-background p-4 rounded-2xl border shadow-sm space-y-1">
                                                    <Label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Total Réparations</Label>
                                                    <p className="text-2xl font-black text-destructive">{totalReparations.toLocaleString()} F</p>
                                                </div>
                                                <div className="bg-background p-4 rounded-2xl border shadow-sm space-y-1">
                                                    <Label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Caution Disponible</Label>
                                                    <p className="text-2xl font-black text-foreground">{cautionRemboursee ? "0" : cautionAmount.toLocaleString()} F</p>
                                                </div>
                                                <div className={cn(
                                                    "p-4 rounded-2xl border shadow-md space-y-1 transition-colors",
                                                    resteAPayer > 0 ? "bg-red-50 border-red-200" : "bg-green-50 border-green-200"
                                                )}>
                                                    <Label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">
                                                        {resteAPayer > 0 ? "Reste à payer par le locataire" : "Montant à restituer"}
                                                    </Label>
                                                    <p className={cn(
                                                        "text-2xl font-black",
                                                        resteAPayer > 0 ? "text-red-700" : "text-green-700"
                                                    )}>
                                                        {Math.abs(resteAPayer).toLocaleString()} F
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <DialogFooter className="bg-muted/10 p-6 flex flex-col sm:flex-row gap-3 border-t">
                                    <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="rounded-xl h-12 px-6">Annuler</Button>
                                    <Button
                                        type="submit"
                                        disabled={createMutation.isPending || (type === 'sortie' && !activeLocation)}
                                        className="rounded-xl h-12 px-8 bg-gradient-to-r from-primary to-primary/80 hover:scale-[1.02] shadow-lg shadow-primary/20 transition-all gap-2"
                                    >
                                        {createMutation.isPending ? (
                                            <>
                                                <Loader2 className="h-5 w-5 animate-spin" />
                                                Traitement...
                                            </>
                                        ) : (
                                            <>
                                                <Check className="h-5 w-5" />
                                                Valider & Télécharger PDF
                                            </>
                                        )}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Rechercher par logement, locataire ou type..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                />
            </div>

            <div className="border rounded-lg bg-card">
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent">
                            <TableHead className="w-[250px]">Bien & Locataire</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Finances</TableHead>
                            <TableHead>Détails</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredEtats.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-12 text-muted-foreground italic">
                                    Aucun état des lieux trouvé
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredEtats.map((edl) => (
                                <TableRow key={edl.id} className="group transition-colors hover:bg-muted/50">
                                    <TableCell>
                                        <div className="font-semibold text-foreground flex items-center gap-2">
                                            <Home className="h-4 w-4 text-primary/60" />
                                            {edl.logement?.titre || 'N/A'}
                                        </div>
                                        <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                                            <User className="h-3 w-3" />
                                            {edl.locataire?.nom_complet || 'N/A'}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-sm font-medium">
                                        {format(new Date(edl.date_constat), "PP", { locale: fr })}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={edl.type === 'entree' ? 'default' : 'secondary'} className="capitalize gap-1">
                                            <ArrowRight className={`h-3 w-3 ${edl.type === 'entree' ? 'rotate-0' : 'rotate-180'}`} />
                                            {edl.type === 'entree' ? 'Entrée' : 'Sortie'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="space-y-1">
                                            <div className="text-sm font-bold text-destructive">
                                                {edl.montant_total_reparation?.toLocaleString()} F
                                            </div>
                                            {edl.type === 'sortie' && (
                                                <div className={cn(
                                                    "text-[10px] font-bold px-1.5 py-0.5 rounded-full inline-block",
                                                    edl.reste_a_payer > 0 ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
                                                )}>
                                                    {edl.reste_a_payer > 0 ? `Reste: ${edl.reste_a_payer.toLocaleString()} F` : `Restitué: ${Math.abs(edl.reste_a_payer).toLocaleString()} F`}
                                                </div>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap gap-1 text-xs">
                                            <span className="px-2 py-0.5 bg-muted rounded-full">
                                                {Array.isArray(edl.items) ? edl.items.length : 0} élém.
                                            </span>
                                            {edl.items?.some(i => i.images?.length > 0) && (
                                                <span className="px-2 py-0.5 bg-primary/10 text-primary rounded-full flex items-center gap-1">
                                                    <ImageIcon className="h-3 w-3" />
                                                    Photos
                                                </span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button variant="ghost" size="icon" onClick={() => etatsDesLieuxApi.exportPdf(edl.id)} title="Télécharger le rapport PDF">
                                                <Download className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => { setSelectedEDL(edl); setEditOpen(true); }}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => { setSelectedEDL(edl); setDeleteOpen(true); }}>
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Delete Confirmation */}
            <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirmer la suppression</DialogTitle>
                        <DialogDescription>
                            Êtes-vous sûr de vouloir supprimer cet état des lieux ? Cette action est irréversible.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteOpen(false)}>Annuler</Button>
                        <Button variant="destructive" onClick={() => selectedEDL && deleteMutation.mutate(selectedEDL.id)} disabled={deleteMutation.isPending}>
                            {deleteMutation.isPending ? "Suppression..." : "Supprimer"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
