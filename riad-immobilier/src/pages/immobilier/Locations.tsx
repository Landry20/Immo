import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { locationsApi } from "@/services/LocationService";
import { logementsApi } from "@/services/LogementService";
import { lokatairesApi } from "@/services/LokataireService";
import { geographyApi } from "@/services/GeographyService";
import { proprietairesApi } from "@/services/ProprietaireService";
import type { Location } from "@/services/LocationService";
import type { Logement } from "@/services/LogementService";
import type { Lokataire } from "@/services/LokataireService";
import type { Ville, Commune } from "@/services/GeographyService";
import type { Proprietaire } from "@/services/ProprietaireService";
import { Plus, Search, Calendar, Home, User, Trash2, FileText, CheckCircle, XCircle, RefreshCw, FolderOpen, Loader2, Check, ChevronsUpDown, Building2 } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useSearchParams } from "react-router-dom";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

export default function Locations() {
    const [locations, setLocations] = useState<Location[]>([]);
    const [logements, setLogements] = useState<Logement[]>([]); // Only free logements
    const [locataires, setLocataires] = useState<Lokataire[]>([]);
    const [proprietaires, setProprietaires] = useState<Proprietaire[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [searchParams, setSearchParams] = useSearchParams(); // URL Params
    const { toast } = useToast();

    const [createOpen, setCreateOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [terminateOpen, setTerminateOpen] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);
    const totalSteps = 4;

    // Confirmation dialog states
    const [suspendOpen, setSuspendOpen] = useState(false);
    const [reactivateOpen, setReactivateOpen] = useState(false);

    const [formData, setFormData] = useState({
        logement_id: "",
        locataire_id: "",
        proprietaire_id: "",
        date_debut: "",
        montant_loyer: "",
        caution_versee: "",
    });

    const [ownerSearchOpen, setOwnerSearchOpen] = useState(false);
    const [tenantSearchOpen, setTenantSearchOpen] = useState(false);
    const [villeSearchOpen, setVilleSearchOpen] = useState(false);
    const [communeSearchOpen, setCommuneSearchOpen] = useState(false);

    // Cascading filters for creation
    const [villes, setVilles] = useState<Ville[]>([]);
    const [communes, setCommunes] = useState<Commune[]>([]);
    const [selectedVilleId, setSelectedVilleId] = useState<string>("");
    const [selectedCommuneId, setSelectedCommuneId] = useState<string>("");

    // Filters for the list (separate from creation)
    const [filterCommunes, setFilterCommunes] = useState<Commune[]>([]);

    const paramVille = searchParams.get('ville') || "all";
    const paramCommune = searchParams.get('commune') || "all";

    // Sync available communes for filter when URL ville changes
    useEffect(() => {
        if (paramVille && paramVille !== "all") {
            const v = villes.find(v => v.nom.toLowerCase() === paramVille.toLowerCase());
            if (v) {
                geographyApi.getCommunes(v.id).then(setFilterCommunes);
            }
        } else {
            setFilterCommunes([]);
        }
    }, [paramVille, villes]);

    const handleFilterVille = (val: string) => {
        const newParams = new URLSearchParams(searchParams);
        if (val && val !== "all") {
            const v = villes.find(v => v.id.toString() === val);
            if (v) newParams.set('ville', v.nom);
        } else {
            newParams.delete('ville');
        }
        newParams.delete('commune'); // Reset commune when ville changes
        setSearchParams(newParams);
    };

    const handleFilterCommune = (val: string) => {
        const newParams = new URLSearchParams(searchParams);
        if (val && val !== "all") {
            const c = filterCommunes.find(c => c.id.toString() === val);
            if (c) newParams.set('commune', c.nom);
        } else {
            newParams.delete('commune');
        }
        setSearchParams(newParams);
    };

    // Helper to get names for string matching with Logement (since Logement uses strings currently)
    const selectedVilleName = villes.find(v => v.id.toString() === selectedVilleId)?.nom || "";
    const selectedCommuneName = communes.find(c => c.id.toString() === selectedCommuneId)?.nom || "";

    const logementsFiltered = logements.filter(l => {
        // Filter by Owner if selected
        if (formData.proprietaire_id && l.proprietaire_id.toString() !== formData.proprietaire_id) return false;

        // Filter by City if selected
        if (selectedVilleId) {
            const villeMatch = l.ville?.toLowerCase() === selectedVilleName.toLowerCase();
            if (!villeMatch) return false;
        }

        // Filter by Commune if selected
        if (selectedCommuneId) {
            const communeMatch = l.commune?.toLowerCase() === selectedCommuneName.toLowerCase();
            if (!communeMatch) return false;
        }

        return true;
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [locs, logs, loks, vs, props] = await Promise.all([
                locationsApi.getAll(),
                logementsApi.getAll(),
                lokatairesApi.getAll(),
                geographyApi.getVilles(),
                proprietairesApi.getAll()
            ]);
            setLocations(locs);
            // Filter logs to only show 'libre' ones for new contracts
            setLogements(logs.filter(l => l.statut === 'libre'));
            setLocataires(loks);
            setVilles(vs);
            setProprietaires(props);
        } catch (error) {
            toast({ title: "Erreur", description: "Impossible de charger les données.", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    // Villes with free properties for selected owner
    const villesByOwner = Array.from(new Set(
        logements
            .filter(l => !formData.proprietaire_id || l.proprietaire_id.toString() === formData.proprietaire_id)
            .map(l => l.ville)
    )).map(vName => villes.find(v => v.nom === vName)).filter(Boolean) as Ville[];

    // Communes with free properties for selected owner and city
    const communesByOwner = Array.from(new Set(
        logements
            .filter(l => (!formData.proprietaire_id || l.proprietaire_id.toString() === formData.proprietaire_id) &&
                (!selectedVilleId || l.ville.toLowerCase() === selectedVilleName.toLowerCase()))
            .map(l => l.commune)
    )).map(cName => communes.find(c => c.nom === cName)).filter(Boolean) as Commune[];

    // Fetch communes when ville changes (Standard logic remains if needed elsewhere)
    useEffect(() => {
        if (selectedVilleId) {
            geographyApi.getCommunes(Number(selectedVilleId)).then(setCommunes);
        } else {
            setCommunes([]);
        }
    }, [selectedVilleId]);

    useEffect(() => {
        fetchData();
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleCreate = async () => {
        if (!formData.logement_id || !formData.locataire_id || !formData.date_debut || !formData.montant_loyer) {
            toast({ title: "Champs manquants", description: "Veuillez remplir tous les champs obligatoires (*).", variant: "destructive" });
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                ...formData,
                logement_id: Number(formData.logement_id),
                locataire_id: Number(formData.locataire_id),
                montant_loyer: Number(formData.montant_loyer),
                caution_versee: formData.caution_versee ? Number(formData.caution_versee) : null,
            };
            await locationsApi.create(payload);
            toast({ title: "Succès", description: "Location créée avec succès." });
            setCreateOpen(false);
            fetchData();
            setFormData({ logement_id: "", locataire_id: "", proprietaire_id: "", date_debut: "", montant_loyer: "", caution_versee: "" });
        } catch (error) {
            toast({ title: "Erreur", description: "Impossible de créer la location. Vérifiez que le logement est libre.", variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleTerminate = async () => {
        if (!selectedLocation) return;
        try {
            await locationsApi.terminate(selectedLocation.id);
            toast({ title: "Succès", description: "Location terminée." });
            setTerminateOpen(false);
            fetchData();
        } catch (error) {
            toast({ title: "Erreur", description: "Impossible de terminer la location.", variant: "destructive" });
        }
    };

    // Populate rent amount when housing is selected
    const handleLogementSelect = (id: string) => {
        setFormData(prev => ({ ...prev, logement_id: id }));
        const log = logements.find(l => l.id === Number(id));
        if (log) {
            setFormData(prev => ({
                ...prev,
                logement_id: id,
                montant_loyer: log.prix.toString(),
                caution_versee: log.mois_caution ? (log.prix * log.mois_caution).toString() : ""
            }));
        }
    };

    const handleUpdate = async () => {
        if (!selectedLocation || !formData.date_debut || !formData.montant_loyer) return;

        setIsSubmitting(true);
        try {
            const payload = {
                date_debut: formData.date_debut,
                montant_loyer: Number(formData.montant_loyer),
                caution_versee: formData.caution_versee ? Number(formData.caution_versee) : null,
            };
            await locationsApi.update(selectedLocation.id, payload);
            toast({ title: "Succès", description: "Location modifiée." });
            setEditOpen(false);
            fetchData();
        } catch (error) {
            toast({ title: "Erreur", description: "Impossible de modifier la location.", variant: "destructive" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleToggleStatus = async (location: Location) => {
        try {
            await locationsApi.toggleStatus(location.id);
            toast({ title: "Succès", description: location.statut === 'actif' ? "Contrat suspendu." : "Contrat réactivé." });
            fetchData();
        } catch (error) {
            toast({ title: "Erreur", description: "Impossible de changer le statut.", variant: "destructive" });
        }
    };

    const openEditDialog = (location: Location) => {
        setSelectedLocation(location);
        setFormData({
            ...formData, // Keep other fields empty or default
            logement_id: location.logement_id.toString(),
            locataire_id: location.locataire_id.toString(),
            date_debut: location.date_debut,
            montant_loyer: location.montant_loyer.toString(),
            caution_versee: location.caution_versee ? location.caution_versee.toString() : "",
        });
        setEditOpen(true);
    };

    const confirmSuspend = (location: Location) => {
        setSelectedLocation(location);
        setSuspendOpen(true);
    };

    const confirmReactivate = (location: Location) => {
        setSelectedLocation(location);
        setReactivateOpen(true);
    };

    const executeToggle = async () => {
        if (!selectedLocation) return;

        setActionLoading(true);
        try {
            await locationsApi.toggleStatus(selectedLocation.id);
            toast({
                title: "Succès",
                description: selectedLocation.statut === 'actif' ? "Contrat suspendu." : "Contrat réactivé."
            });
            fetchData();
            setSuspendOpen(false);
            setReactivateOpen(false);
        } catch (error) {
            toast({ title: "Erreur", description: "Impossible de changer le statut.", variant: "destructive" });
        } finally {
            setActionLoading(false);
        }
    };




    const filteredLocations = locations.filter(l => {
        const matchesTerm = l.logement?.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            l.locataire?.nom_complet.toLowerCase().includes(searchTerm.toLowerCase());

        let matchesVille = true;
        let matchesCommune = true;

        if (paramVille && paramVille !== "all") {
            // Case insensitive comparison for URL params as well
            matchesVille = l.logement?.ville?.toLowerCase() === paramVille.toLowerCase();
        }
        if (paramCommune && paramCommune !== "all") {
            matchesCommune = l.logement?.commune?.toLowerCase() === paramCommune.toLowerCase();
        }

        return matchesTerm && matchesVille && matchesCommune;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4">
                {/* Buttons Row - moved to top as requested */}
                <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={fetchData} className="rounded-xl border-dashed">
                        <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        Actualiser
                    </Button>
                    <Button onClick={() => setCreateOpen(true)} className="rounded-xl shadow-lg shadow-primary/20 bg-gradient-to-r from-primary to-primary/80 hover:to-primary">
                        <Plus className="mr-2 h-4 w-4" /> Nouvelle Location
                    </Button>
                </div>

                {/* Filter Row */}
                <div className="flex flex-col xl:flex-row justify-between gap-4">
                    <div className="flex flex-col sm:flex-row gap-2 flex-1 relative">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Rechercher..."
                                className="pl-8 rounded-xl bg-background"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        {/* Filters */}
                        <div className="flex gap-2">
                            <Select
                                value={villes.find(v => v.nom.toLowerCase() === paramVille.toLowerCase())?.id.toString() || "all"}
                                onValueChange={handleFilterVille}
                            >
                                <SelectTrigger className="w-[180px] rounded-xl">
                                    <SelectValue placeholder="Toutes les villes" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Toutes les villes</SelectItem>
                                    {villes.map(v => (
                                        <SelectItem key={v.id} value={v.id.toString()}>{v.nom}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select
                                value={filterCommunes.find(c => c.nom.toLowerCase() === paramCommune.toLowerCase())?.id.toString() || "all"}
                                onValueChange={handleFilterCommune}
                                disabled={!paramVille || paramVille === "all"}
                            >
                                <SelectTrigger className="w-[180px] rounded-xl">
                                    <SelectValue placeholder="Toutes communes" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Toutes communes</SelectItem>
                                    {filterCommunes.map(c => (
                                        <SelectItem key={c.id} value={c.id.toString()}>{c.nom}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
            </div>

            {filteredLocations.length === 0 && !loading ? (
                <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-muted-foreground/20 rounded-2xl bg-muted/5">
                    <div className="bg-muted p-4 rounded-full mb-4">
                        <FolderOpen className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">Aucune location trouvée</h3>
                    <p className="text-muted-foreground max-w-sm mb-6">
                        Il n'y a pas encore de contrats de location enregistrés ou votre recherche ne donne aucun résultat.
                    </p>
                    <Button onClick={() => setCreateOpen(true)} className="rounded-xl">
                        <Plus className="mr-2 h-4 w-4" /> Ajouter une Location
                    </Button>
                </div>
            ) : (

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredLocations.map((location) => (
                        <Card key={location.id} className="relative overflow-hidden group hover:shadow-lg transition-all border-border/50">
                            <div className={`absolute top-0 left-0 w-1 h-full ${location.statut === 'actif' ? 'bg-green-500' : 'bg-gray-300'}`} />
                            <CardHeader className="pb-2 pl-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-bold text-lg">{location.logement?.titre || 'Logement Supprimé'}</h3>
                                        <div className="text-sm text-muted-foreground flex items-center mt-1">
                                            <User className="h-3 w-3 mr-1" />
                                            {location.locataire?.nom_complet || 'Locataire Supprimé'}
                                        </div>
                                    </div>
                                    <Badge variant={location.statut === 'actif' ? 'default' : 'secondary'} className={location.statut === 'actif' ? 'bg-green-100 text-green-700 hover:bg-green-200' : ''}>
                                        {location.statut === 'actif' ? 'En cours' : 'Terminé'}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="pl-6 pt-2 space-y-3">
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div className="flex flex-col">
                                        <span className="text-muted-foreground text-xs uppercase">Loyer</span>
                                        <span className="font-bold">{location.montant_loyer.toLocaleString()} F</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-muted-foreground text-xs uppercase">Caution</span>
                                        <span className="font-bold">{location.caution_versee?.toLocaleString() || '0'} F</span>
                                    </div>
                                    <div className="flex flex-col col-span-2 mt-2">
                                        <span className="text-muted-foreground text-xs uppercase mb-1">Période</span>
                                        <div className="flex items-center gap-2 text-sm bg-muted/40 p-2 rounded-lg">
                                            <Calendar className="h-4 w-4 opacity-50" />
                                            <span>{format(new Date(location.date_debut), 'dd MMM yyyy', { locale: fr })}</span>
                                            <span className="text-muted-foreground">→</span>
                                            <span>{location.date_fin ? format(new Date(location.date_fin), 'dd MMM yyyy', { locale: fr }) : 'Indéfini'}</span>
                                        </div>
                                    </div>
                                </div>
                                {/* Badge Status Customization */}
                                {location.statut === 'suspendu' && (
                                    <div className="mt-2 p-2 bg-orange-100 text-orange-700 text-xs rounded-md border border-orange-200">
                                        ⚠️ Contrat suspendu. Les loyers ne sont plus générés.
                                    </div>
                                )}
                            </CardContent>
                            <CardFooter className="pl-6 bg-muted/20 border-t border-border/50 pt-3 flex flex-col gap-2">
                                <div className="flex w-full gap-2">
                                    {/* Edit Button */}
                                    <Button variant="outline" size="sm" className="flex-1" onClick={() => openEditDialog(location)}>
                                        <FileText className="h-4 w-4 mr-2" /> Modifier
                                    </Button>

                                    {/* Suspend/Activate Button */}
                                    {location.statut !== 'termine' && location.statut !== 'resilie' && (
                                        <Button
                                            variant={location.statut === 'actif' ? "secondary" : "default"}
                                            size="sm"
                                            className="flex-1"
                                            onClick={() => location.statut === 'actif' ? confirmSuspend(location) : confirmReactivate(location)}
                                        >
                                            {location.statut === 'actif' ? (
                                                <><XCircle className="h-4 w-4 mr-2" /> Suspendre</>
                                            ) : (
                                                <><CheckCircle className="h-4 w-4 mr-2" /> Activer</>
                                            )}
                                        </Button>
                                    )}
                                </div>

                                {location.statut !== 'termine' && location.statut !== 'resilie' ? (
                                    <Button variant="destructive" size="sm" className="w-full rounded-lg" onClick={() => { setSelectedLocation(location); setTerminateOpen(true); }}>
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Terminer le contrat
                                    </Button>
                                ) : (
                                    <Button variant="outline" size="sm" className="w-full rounded-lg" disabled>
                                        <CheckCircle className="h-4 w-4 mr-2" />
                                        Contrat clôturé
                                    </Button>
                                )}
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )
            }

            {/* Create Dialog */}
            <Dialog open={createOpen} onOpenChange={(open) => {
                setCreateOpen(open);
                if (!open) {
                    setSelectedVilleId("");
                    setSelectedCommuneId("");
                    setFormData({ logement_id: "", locataire_id: "", proprietaire_id: "", date_debut: "", montant_loyer: "", caution_versee: "" });
                    setOwnerSearchOpen(false);
                    setTenantSearchOpen(false);
                    setVilleSearchOpen(false);
                    setCommuneSearchOpen(false);
                    setCurrentStep(1);
                }
            }}>
                <DialogContent className="sm:max-w-[550px] rounded-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Plus className="h-5 w-5 text-primary" />
                            Nouveau Contrat de Location
                        </DialogTitle>
                        <DialogDescription>Étape {currentStep} sur {totalSteps}</DialogDescription>
                    </DialogHeader>

                    <div className="py-2">
                        <Progress value={(currentStep / totalSteps) * 100} className="h-2 rounded-full" />
                    </div>

                    <div className="space-y-4 py-4">
                        {/* ÉTAPE 1: Propriétaire & Localisation */}
                        {currentStep === 1 && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                                <div className="space-y-2">
                                    <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">1. Sélection du Propriétaire</Label>
                                    <Popover open={ownerSearchOpen} onOpenChange={setOwnerSearchOpen}>
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                className="w-full justify-between h-12 rounded-xl border-2 hover:border-primary/50 transition-all font-medium"
                                            >
                                                {formData.proprietaire_id
                                                    ? proprietaires.find(p => p.id.toString() === formData.proprietaire_id)?.nom_complet
                                                    : "Rechercher un propriétaire..."}
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[400px] p-0 rounded-xl shadow-2xl border-border/50">
                                            <Command className="rounded-xl">
                                                <CommandInput placeholder="Chercher un propriétaire..." className="h-12" />
                                                <CommandList className="max-h-[300px]">
                                                    <CommandEmpty>Aucun propriétaire trouvé.</CommandEmpty>
                                                    <CommandGroup>
                                                        {proprietaires.map((p) => (
                                                            <CommandItem
                                                                key={p.id}
                                                                value={p.nom_complet}
                                                                onSelect={() => {
                                                                    setFormData(prev => ({ ...prev, proprietaire_id: p.id.toString(), logement_id: "" }));
                                                                    setSelectedVilleId("");
                                                                    setSelectedCommuneId("");
                                                                    setOwnerSearchOpen(false);
                                                                }}
                                                                className="flex items-center justify-between py-3 px-4 cursor-pointer hover:bg-primary/5"
                                                            >
                                                                <div className="flex flex-col">
                                                                    <span className="font-bold">{p.nom_complet}</span>
                                                                    <span className="text-xs text-muted-foreground">{p.contact}</span>
                                                                </div>
                                                                {formData.proprietaire_id === p.id.toString() && <Check className="h-4 w-4 text-primary" />}
                                                            </CommandItem>
                                                        ))}
                                                    </CommandGroup>
                                                </CommandList>
                                            </Command>
                                        </PopoverContent>
                                    </Popover>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Ville</Label>
                                        <Popover open={villeSearchOpen} onOpenChange={setVilleSearchOpen}>
                                            <PopoverTrigger asChild disabled={!formData.proprietaire_id}>
                                                <Button
                                                    variant="outline"
                                                    role="combobox"
                                                    className="w-full justify-between rounded-xl font-normal"
                                                >
                                                    {selectedVilleName || "Choisir..."}
                                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-[200px] p-0 rounded-xl">
                                                <Command>
                                                    <CommandInput placeholder="Chercher..." />
                                                    <CommandList>
                                                        <CommandEmpty>Aucune ville.</CommandEmpty>
                                                        <CommandGroup>
                                                            <CommandItem onSelect={() => { setSelectedVilleId(""); setSelectedCommuneId(""); setFormData(prev => ({ ...prev, logement_id: "" })); setVilleSearchOpen(false); }}>
                                                                Toutes
                                                            </CommandItem>
                                                            {villesByOwner.map((v) => (
                                                                <CommandItem
                                                                    key={v.id}
                                                                    value={v.nom}
                                                                    onSelect={() => {
                                                                        setSelectedVilleId(v.id.toString());
                                                                        setSelectedCommuneId("");
                                                                        setFormData(prev => ({ ...prev, logement_id: "" }));
                                                                        setVilleSearchOpen(false);
                                                                    }}
                                                                >
                                                                    <Check className={cn("mr-2 h-4 w-4", selectedVilleId === v.id.toString() ? "opacity-100" : "opacity-0")} />
                                                                    {v.nom}
                                                                </CommandItem>
                                                            ))}
                                                        </CommandGroup>
                                                    </CommandList>
                                                </Command>
                                            </PopoverContent>
                                        </Popover>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Commune</Label>
                                        <Popover open={communeSearchOpen} onOpenChange={setCommuneSearchOpen}>
                                            <PopoverTrigger asChild disabled={!selectedVilleId}>
                                                <Button
                                                    variant="outline"
                                                    role="combobox"
                                                    className="w-full justify-between rounded-xl font-normal"
                                                >
                                                    {selectedCommuneName || "Choisir..."}
                                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-[200px] p-0 rounded-xl">
                                                <Command>
                                                    <CommandInput placeholder="Chercher..." />
                                                    <CommandList>
                                                        <CommandEmpty>Aucune commune.</CommandEmpty>
                                                        <CommandGroup>
                                                            <CommandItem onSelect={() => { setSelectedCommuneId(""); setFormData(prev => ({ ...prev, logement_id: "" })); setCommuneSearchOpen(false); }}>
                                                                Toutes
                                                            </CommandItem>
                                                            {communesByOwner.map((c) => (
                                                                <CommandItem
                                                                    key={c.id}
                                                                    value={c.nom}
                                                                    onSelect={() => {
                                                                        setSelectedCommuneId(c.id.toString());
                                                                        setFormData(prev => ({ ...prev, logement_id: "" }));
                                                                        setCommuneSearchOpen(false);
                                                                    }}
                                                                >
                                                                    <Check className={cn("mr-2 h-4 w-4", selectedCommuneId === c.id.toString() ? "opacity-100" : "opacity-0")} />
                                                                    {c.nom}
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
                        )}

                        {/* ÉTAPE 2: Logement */}
                        {currentStep === 2 && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                                <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">2. Sélection du Logement Libre</Label>
                                <div className="grid gap-3">
                                    {logementsFiltered.length === 0 ? (
                                        <div className="py-12 text-center bg-muted/20 rounded-2xl border-2 border-dashed border-muted-foreground/10">
                                            <Home className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                                            <p className="text-sm text-muted-foreground italic">Aucun logement disponible pour ces critères.</p>
                                        </div>
                                    ) : (
                                        logementsFiltered.map(l => (
                                            <div
                                                key={l.id}
                                                onClick={() => handleLogementSelect(l.id.toString())}
                                                className={cn(
                                                    "p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between group",
                                                    formData.logement_id === l.id.toString()
                                                        ? "border-primary bg-primary/5 shadow-md"
                                                        : "border-border hover:border-primary/30 hover:bg-accent/5"
                                                )}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={cn("p-2 rounded-lg transition-colors", formData.logement_id === l.id.toString() ? "bg-primary text-white" : "bg-muted text-muted-foreground group-hover:bg-primary/20 group-hover:text-primary")}>
                                                        <Home className="h-5 w-5" />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-sm">{l.titre}</h4>
                                                        <p className="text-xs text-muted-foreground">{l.commune}, {l.ville}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="font-bold text-primary">{l.prix.toLocaleString()} F</div>
                                                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Loyer Mensuel</div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ÉTAPE 3: Locataire */}
                        {currentStep === 3 && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                                <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">3. Sélection du Locataire</Label>
                                <Popover open={tenantSearchOpen} onOpenChange={setTenantSearchOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            variant="outline"
                                            role="combobox"
                                            className="w-full justify-between h-14 rounded-xl border-2 hover:border-primary/50 transition-all font-medium"
                                        >
                                            <div className="flex items-center gap-3">
                                                <User className="h-5 w-5 opacity-50" />
                                                {formData.locataire_id
                                                    ? locataires.find(l => l.id.toString() === formData.locataire_id)?.nom_complet
                                                    : "Rechercher un locataire..."}
                                            </div>
                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[450px] p-0 rounded-xl shadow-2xl border-border/50">
                                        <Command className="rounded-xl">
                                            <CommandInput placeholder="Nom du locataire..." className="h-12" />
                                            <CommandList className="max-h-[300px]">
                                                <CommandEmpty>Aucun locataire trouvé.</CommandEmpty>
                                                <CommandGroup>
                                                    {locataires.map((l) => (
                                                        <CommandItem
                                                            key={l.id}
                                                            value={l.nom_complet}
                                                            onSelect={() => {
                                                                setFormData(prev => ({ ...prev, locataire_id: l.id.toString() }));
                                                                setTenantSearchOpen(false);
                                                            }}
                                                            className="flex items-center justify-between py-3 px-4 cursor-pointer hover:bg-primary/5"
                                                        >
                                                            <div className="flex items-center gap-3">
                                                                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                                                                    <User className="h-5 w-5" />
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <span className="font-bold">{l.nom_complet}</span>
                                                                    <span className="text-xs text-muted-foreground">{l.profession || 'Sans profession'} • {l.numero}</span>
                                                                </div>
                                                            </div>
                                                            {formData.locataire_id === l.id.toString() && <Check className="h-4 w-4 text-primary" />}
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                                {formData.locataire_id && (
                                    <Card className="bg-primary/5 border-primary/20 shadow-none">
                                        <CardHeader className="py-3 px-4">
                                            <CardTitle className="text-sm font-bold flex items-center gap-2">
                                                <User className="h-4 w-4" /> Locataire Sélectionné
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="py-2 px-4 space-y-2">
                                            <div className="flex justify-between text-xs">
                                                <span className="text-muted-foreground">Nom Complt:</span>
                                                <span className="font-medium text-foreground">{locataires.find(l => l.id.toString() === formData.locataire_id)?.nom_complet}</span>
                                            </div>
                                            <div className="flex justify-between text-xs">
                                                <span className="text-muted-foreground">Contact:</span>
                                                <span className="font-medium text-foreground">{locataires.find(l => l.id.toString() === formData.locataire_id)?.numero}</span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                            </div>
                        )}

                        {/* ÉTAPE 4: Conditions & Finalisation */}
                        {currentStep === 4 && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                                <Label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">4. Conditions Finales</Label>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-xs font-semibold">Date de début</Label>
                                        <div className="relative">
                                            <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground z-10" />
                                            <Input id="date_debut" type="date" value={formData.date_debut} onChange={handleInputChange} className="rounded-xl pl-10 h-11" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-semibold">Loyer Mensuel (F)</Label>
                                        <Input id="montant_loyer" type="number" value={formData.montant_loyer} onChange={handleInputChange} className="rounded-xl h-11 border-2" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-semibold">Caution Versée (F)</Label>
                                    <Input id="caution_versee" type="number" value={formData.caution_versee} onChange={handleInputChange} className="rounded-xl h-11 border-2" />
                                </div>

                                <Separator className="my-2" />

                                <div className="bg-muted/40 p-4 rounded-2xl space-y-3">
                                    <h4 className="text-xs font-bold uppercase text-muted-foreground tracking-widest">Récapitulatif</h4>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground flex items-center gap-1"><Home className="h-3 w-3" /> Bien:</span>
                                            <span className="font-semibold">{logements.find(l => l.id.toString() === formData.logement_id)?.titre}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground flex items-center gap-1"><User className="h-3 w-3" /> Locataire:</span>
                                            <span className="font-semibold">{locataires.find(l => l.id.toString() === formData.locataire_id)?.nom_complet}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <DialogFooter className="flex sm:justify-between items-center bg-muted/20 -mx-6 -mb-6 p-6 mt-4 border-t rounded-b-2xl">
                        <Button
                            variant="ghost"
                            onClick={() => {
                                if (currentStep === 1) setCreateOpen(false);
                                else setCurrentStep(prev => prev - 1);
                            }}
                            className="rounded-xl px-6"
                        >
                            {currentStep === 1 ? 'Annuler' : 'Précédent'}
                        </Button>

                        {currentStep < totalSteps ? (
                            <Button
                                onClick={() => {
                                    // Validation par étape
                                    if (currentStep === 1 && !formData.proprietaire_id) {
                                        toast({ title: "Sélection requise", description: "Veuillez choisir un propriétaire.", variant: "destructive" });
                                        return;
                                    }
                                    if (currentStep === 2 && !formData.logement_id) {
                                        toast({ title: "Sélection requise", description: "Veuillez choisir un logement.", variant: "destructive" });
                                        return;
                                    }
                                    if (currentStep === 3 && !formData.locataire_id) {
                                        toast({ title: "Sélection requise", description: "Veuillez choisir un locataire.", variant: "destructive" });
                                        return;
                                    }
                                    setCurrentStep(prev => prev + 1);
                                }}
                                className="rounded-xl px-8 shadow-md shadow-primary/10"
                            >
                                Suivant
                            </Button>
                        ) : (
                            <Button
                                onClick={handleCreate}
                                disabled={isSubmitting}
                                className="rounded-xl px-8 bg-gradient-to-r from-primary to-primary/80"
                            >
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Confirmer la Location
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Terminate Dialog */}
            {/* Terminate Dialog */}
            <Dialog open={terminateOpen} onOpenChange={setTerminateOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Terminer la location</DialogTitle>
                        <DialogDescription>
                            Êtes-vous sûr de vouloir terminer ce contrat ? Le logement sera marqué comme "Libre".
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setTerminateOpen(false)}>Annuler</Button>
                        <Button variant="destructive" onClick={handleTerminate}>Confirmer Clôture</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Modifier la Location</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Date Début</Label>
                                <Input id="date_debut" type="date" value={formData.date_debut} onChange={handleInputChange} />
                            </div>
                            <div className="space-y-2">
                                <Label>Loyer Mensuel</Label>
                                <Input id="montant_loyer" type="number" value={formData.montant_loyer} onChange={handleInputChange} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Caution Versée</Label>
                            <Input id="caution_versee" type="number" value={formData.caution_versee} onChange={handleInputChange} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditOpen(false)}>Annuler</Button>
                        <Button onClick={handleUpdate} disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Enregistrer
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Suspend Confirmation Dialog */}
            <Dialog open={suspendOpen} onOpenChange={setSuspendOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirmer la Suspension</DialogTitle>
                        <DialogDescription>
                            Voulez-vous vraiment suspendre ce contrat ?<br />
                            Le locataire sera marqué comme suspendu et l'action sera enregistrée.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setSuspendOpen(false)}>Annuler</Button>
                        <Button variant="destructive" onClick={executeToggle} disabled={actionLoading}>
                            {actionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Confirmer Suspension
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Reactivate Confirmation Dialog */}
            <Dialog open={reactivateOpen} onOpenChange={setReactivateOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirmer la Réactivation</DialogTitle>
                        <DialogDescription>
                            Voulez-vous réactiver ce contrat ?<br />
                            Le locataire reprendra son statut actif.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setReactivateOpen(false)}>Annuler</Button>
                        <Button className="bg-green-600 hover:bg-green-700" onClick={executeToggle} disabled={actionLoading}>
                            {actionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Confirmer Réactivation
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div >
    );
}
