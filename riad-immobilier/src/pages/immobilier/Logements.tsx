import { useState, useEffect } from "react";
import { Plus, Search, Home, MapPin, RefreshCw, Edit, Trash2, Upload, Loader2, Coins, Ruler, Euro, Download, Banknote, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { logementsApi } from "@/services/LogementService";
import type { Logement } from "@/services/LogementService";
import { apiClient } from "@/services/apiClient";
import { proprietairesApi } from "@/services/ProprietaireService";
import type { Proprietaire } from "@/services/ProprietaireService";
import { geographyApi } from "@/services/GeographyService";
import type { Ville, Commune } from "@/services/GeographyService";

/**
 * Composant affichant une carte individuelle pour un logement.
 */
const PropertyCard = ({ property, onEdit, onDelete, onViewDetails }: { property: Logement, onEdit: (p: Logement) => void, onDelete: (p: Logement) => void, onViewDetails: (p: Logement) => void }) => {
  const hasImage = property.image && !property.image.includes('blob');
  return (
    // ... rendu de la carte ...
    <Card className="overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-all duration-300 group rounded-2xl h-full flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted flex items-center justify-center">
        {hasImage ? (
          <img
            src={property.image?.startsWith('http') ? property.image : `${import.meta.env.VITE_API_BASE_URL}/storage/${property.image}`}
            alt={property.titre}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement?.classList.add('flex', 'items-center', 'justify-center');
              const icon = document.createElement('div');
              icon.innerHTML = '<div class="flex flex-col items-center justify-center text-muted-foreground/20"><svg class="h-16 w-16 mb-2" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg><span class="text-xs font-medium uppercase tracking-widest">Sans Image</span></div>';
              e.currentTarget.parentElement?.appendChild(icon);
            }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-muted-foreground/20">
            <Home className="h-16 w-16 mb-2" />
            <span className="text-xs font-medium uppercase tracking-widest">Sans Image</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <Badge variant="secondary" className="bg-background/90 text-foreground backdrop-blur-md shadow-sm border border-border/50">
            {property.categorie === 'vente' ? 'Vente' : 'Location'}
          </Badge>
        </div>
        {property.video && (
          <div className="absolute top-3 right-3">
            <Badge variant="secondary" className="bg-background/90 text-foreground backdrop-blur-md shadow-sm border border-border/50">
              Vidéo
            </Badge>
          </div>
        )}
      </div>
      <CardHeader className="p-4">
        <div className="flex justify-between items-start gap-2">
          <div className="w-full">
            <h3 className="font-bold text-lg line-clamp-1 group-hover:text-primary transition-colors">{property.titre}</h3>
            <div className="flex items-center text-muted-foreground text-sm mt-1">
              <MapPin className="h-3 w-3 mr-1" />
              {property.ville}, {property.commune || 'N/A'}
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="font-bold text-primary whitespace-nowrap">
              {Number(property.prix).toLocaleString()} F
            </p>
            <p className="text-xs text-muted-foreground">
              {property.categorie === 'location' ? 'Loyer / mois' : 'Prix de vente'}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0 flex-grow">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Ruler className="h-4 w-4" />
            {property.superficie || "N/A"} m²
          </div>
          <div className="flex items-center gap-1">
            <Home className="h-4 w-4" />
            {property.type_maison}
          </div>
        </div>
        <div className="mt-3 flex gap-2 flex-wrap">
          <Badge variant={property.statut === 'libre' ? 'default' : 'destructive'} className={property.statut === 'libre' ? 'bg-green-500 hover:bg-green-600' : ''}>
            {property.statut === 'libre' ? 'Libre' : 'Occupé'}
          </Badge>
          {property.mois_caution && property.categorie === 'location' && (
            <Badge variant="outline" className="text-xs">
              Caution: {property.mois_caution} {property.mois_caution > 1 ? 'mois' : 'mois'}
            </Badge>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 border-t border-border/50 bg-muted/30 flex gap-2 mt-auto">
        <Button variant="outline" size="sm" className="flex-1 rounded-xl" onClick={() => onViewDetails(property)}>
          Voir détails
        </Button>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => onEdit(property)}>
            <Edit className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => onDelete(property)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

/**
 * Page principale de gestion du parc immobilier.
 * Gère l'affichage en grille, les filtres par ville/commune, l'export PDF
 * et le cycle de vie (CRUD) des logements.
 */
export default function Logements() {
  // États pour les données et le chargement
  const [properties, setProperties] = useState<Logement[]>([]);
  const [proprietaires, setProprietaires] = useState<Proprietaire[]>([]);
  const [loading, setLoading] = useState(true);

  // États pour la recherche et les filtres
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVille, setSelectedVille] = useState<string>("all");
  const [selectedCommune, setSelectedCommune] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("libre");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // États de gestion des fenêtres modales (dialogs)
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportVille, setExportVille] = useState<string>("all");
  const [exportCommune, setExportCommune] = useState<string>("all");

  // État pour le logement sélectionné (édition/suppression)
  const [selectedLogement, setSelectedLogement] = useState<Logement | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Déclenche l'exportation de la liste filtrée en format PDF.
   */
  const handleExportPdf = async () => {
    try {
      const params = new URLSearchParams();
      if (exportVille !== "all") params.append("ville", exportVille);
      if (exportCommune !== "all") params.append("commune", exportCommune);

      const response = await apiClient.get(`/logements/export-pdf?${params.toString()}`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `logements_${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast({
        title: "Export réussi",
        description: "Le PDF a été téléchargé avec succès."
      });
      setExportOpen(false);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'exporter le PDF.",
        variant: "destructive"
      });
    }
  };

  // New Property Form State
  const [formData, setFormData] = useState<any>({
    titre: "",
    adresse: "",
    ville: "",
    commune: "",
    type_maison: "",
    categorie: "location",
    prix: "",
    mois_caution: "",
    superficie: "",
    statut: "libre",
    proprietaire_id: "",
    image: null,
    video: null
  });
  const [ownerSearchOpen, setOwnerSearchOpen] = useState(false);
  const [villesList, setVillesList] = useState<Ville[]>([]);
  const [communesList, setCommunesList] = useState<Commune[]>([]);
  const [villeSearchOpen, setVilleSearchOpen] = useState(false);
  const [communeSearchOpen, setCommuneSearchOpen] = useState(false);

  // Fetch data from API
  const fetchData = async () => {
    setLoading(true);
    try {
      const [logs, props] = await Promise.all([
        logementsApi.getAll(),
        proprietairesApi.getAll()
      ]);
      setProperties(logs);
      setProprietaires(props);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les données.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    geographyApi.getVilles().then(setVillesList);
  }, []);

  // Fetch communes when ville changes in formData
  useEffect(() => {
    if (formData.ville) {
      const selectedVille = villesList.find(v => v.nom === formData.ville);
      if (selectedVille) {
        geographyApi.getCommunes(selectedVille.id).then(setCommunesList);
      } else {
        setCommunesList([]);
      }
    } else {
      setCommunesList([]);
    }
  }, [formData.ville, villesList]);

  const villes = Array.from(new Set(properties.map(p => p.ville)));
  const communes = selectedVille === "all"
    ? []
    : Array.from(new Set(properties.filter(p => p.ville === selectedVille).map(p => p.commune || "")));

  const filteredProperties = properties.filter((property) => {
    const matchSearch = property.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.adresse?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.ville?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.commune?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchVille = selectedVille === "all" || property.ville === selectedVille;
    const matchCommune = selectedCommune === "all" || property.commune === selectedCommune;
    const matchCategory = categoryFilter === "all" || property.categorie === categoryFilter;
    const matchStatus = statusFilter === "tous" || property.statut === statusFilter;

    return matchSearch && matchVille && matchCommune && matchCategory && matchStatus;
  });

  const handleRefresh = () => {
    fetchData();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };


  const handleSelectChange = (id: string, value: string) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.proprietaire_id) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un propriétaire.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });

      await logementsApi.create(data);
      toast({
        title: "Logement ajouté",
        description: "Le logement a été ajouté avec succès.",
        className: "bg-success text-white border-none"
      });
      setOpen(false);
      fetchData();
      //Reset form
      setFormData({
        titre: "",
        adresse: "",
        ville: "",
        commune: "",
        type_maison: "",
        categorie: "location",
        prix: "",
        mois_caution: "",
        superficie: "",
        statut: "libre",
        proprietaire_id: ""
      });

    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de l'ajout.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (logement: Logement) => {
    setSelectedLogement(logement);
    setFormData({
      titre: logement.titre,
      adresse: logement.adresse || "",
      ville: logement.ville,
      commune: logement.commune || "",
      type_maison: logement.type_maison,
      categorie: logement.categorie,
      prix: logement.prix.toString(),
      mois_caution: logement.mois_caution?.toString() || "",
      superficie: logement.superficie,
      statut: logement.statut,
      proprietaire_id: logement.proprietaire_id?.toString() || "",
      image: null,
      video: null
    });
    setEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLogement) return;
    setIsSubmitting(true);
    try {
      const data = new FormData();
      data.append('titre', formData.titre);
      data.append('adresse', formData.adresse || "");
      data.append('ville', formData.ville);
      data.append('commune', formData.commune || "");
      data.append('type_maison', formData.type_maison);
      data.append('categorie', formData.categorie);
      data.append('prix', formData.prix);
      if (formData.mois_caution) data.append('mois_caution', formData.mois_caution);
      data.append('superficie', formData.superficie);
      data.append('statut', formData.statut);
      data.append('proprietaire_id', formData.proprietaire_id);

      // Handle file inputs separately if they exist in state (need separate state or ref for files?)
      // Currently files are handled via handleFileChange but formData state doesn't hold File objects directly?
      // Wait, handleFileChange updates formData with File objects?
      // Let's check handleFileChange (it wasn't in the viewed snippet).
      // If formData has files, they are in the keys.
      // But formData interface defined in state initialization was strings.
      // I will trust that if I add file inputs, I need to check them.
      // For now, I'll stick to what was there but sanitized.

      // If there are files in formData (from existing logic I haven't seen fully), I should preserve them.
      // But standard textual formData approach:
      // Revert to Object.keys but skip empty `mois_caution`.

      Object.keys(formData).forEach(key => {
        if (key === 'mois_caution' && formData[key] === "") return;
        if ((key === 'image' || key === 'video') && !formData[key]) return;
        data.set(key, formData[key]);
      });
      data.set('statut', 'libre'); // Always libre

      data.append('_method', 'PUT');

      await logementsApi.update(selectedLogement.id, data);
      toast({
        title: "Logement modifié",
        description: "Le logement a été modifié avec succès.",
        className: "bg-success text-white border-none"
      });
      setEditOpen(false);
      fetchData();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de la modification.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (logement: Logement) => {
    setSelectedLogement(logement);
    setDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedLogement) return;
    try {
      await logementsApi.delete(selectedLogement.id);
      toast({
        title: "Logement supprimé",
        description: "Le logement a été supprimé avec succès.",
      });
      fetchData();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de la suppression.",
        variant: "destructive"
      });
    } finally {
      setDeleteOpen(false);
    }
  };

  if (loading) {
    return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-foreground">Logements</h1>
          <p className="text-muted-foreground mt-1 font-medium">
            Gérez votre portefeuille immobilier
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setExportOpen(true)} variant="outline" className="gap-2 rounded-xl border-dashed border-primary/50 text-primary hover:bg-primary/5">
            <Download className="h-4 w-4" />
            Exporter PDF
          </Button>
          <Button onClick={handleRefresh} variant="outline" className="gap-2 rounded-xl">
            <RefreshCw className="h-4 w-4" />
            Actualiser
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                <Plus className="h-4 w-4" />
                Ajouter un logement
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] rounded-2xl max-h-[90vh] overflow-y-auto">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>Ajouter un logement</DialogTitle>
                  <DialogDescription>
                    Remplissez les informations. Photos et vidéos sont optionnelles.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">

                  {/* Propriétaire Selection Searchable */}
                  <div className="grid gap-2">
                    <Label htmlFor="proprietaire">Propriétaire <span className="text-destructive">*</span></Label>
                    <Popover open={ownerSearchOpen} onOpenChange={setOwnerSearchOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={ownerSearchOpen}
                          className="justify-between rounded-xl font-normal"
                        >
                          {formData.proprietaire_id
                            ? proprietaires.find((p) => p.id.toString() === formData.proprietaire_id)?.nom_complet
                            : "Rechercher un propriétaire..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[400px] p-0 rounded-xl shadow-xl border-border/50">
                        <Command className="rounded-xl">
                          <CommandInput placeholder="Taper le nom du propriétaire..." />
                          <CommandList>
                            <CommandEmpty>Aucun propriétaire trouvé.</CommandEmpty>
                            <CommandGroup>
                              {proprietaires.map((p) => (
                                <CommandItem
                                  key={p.id}
                                  value={p.nom_complet}
                                  onSelect={() => {
                                    handleSelectChange('proprietaire_id', p.id.toString());
                                    setOwnerSearchOpen(false);
                                  }}
                                  className="flex items-center justify-between py-2 px-4 cursor-pointer"
                                >
                                  <div className="flex flex-col">
                                    <span className="font-bold">{p.nom_complet}</span>
                                    <span className="text-xs text-muted-foreground">{p.contact} • {p.ville}</span>
                                  </div>
                                  <Check
                                    className={cn(
                                      "ml-auto h-4 w-4",
                                      formData.proprietaire_id === p.id.toString() ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="titre">Titre <span className="text-destructive">*</span></Label>
                    <Input id="titre" value={formData.titre} onChange={handleInputChange} placeholder="Ex: Appartement Moderne Paris 15e" required className="rounded-xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="ville">Ville <span className="text-destructive">*</span></Label>
                      <Popover open={villeSearchOpen} onOpenChange={setVilleSearchOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={villeSearchOpen}
                            className="justify-between rounded-xl font-normal"
                          >
                            {formData.ville || "Rechercher une ville..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[200px] p-0 rounded-xl shadow-xl border-border/50">
                          <Command className="rounded-xl">
                            <CommandInput placeholder="Chercher une ville..." />
                            <CommandList>
                              <CommandEmpty>Aucune ville trouvée.</CommandEmpty>
                              <CommandGroup>
                                {villesList.map((v) => (
                                  <CommandItem
                                    key={v.id}
                                    value={v.nom}
                                    onSelect={() => {
                                      handleSelectChange('ville', v.nom);
                                      handleSelectChange('commune', ''); // Reset commune when ville changes
                                      setVilleSearchOpen(false);
                                    }}
                                    className="cursor-pointer"
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        formData.ville === v.nom ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                    {v.nom}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="commune">Commune <span className="text-destructive">*</span></Label>
                      <Popover open={communeSearchOpen} onOpenChange={setCommuneSearchOpen}>
                        <PopoverTrigger asChild disabled={!formData.ville}>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={communeSearchOpen}
                            className="justify-between rounded-xl font-normal"
                          >
                            {formData.commune || "Rechercher une commune..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[200px] p-0 rounded-xl shadow-xl border-border/50">
                          <Command className="rounded-xl">
                            <CommandInput placeholder="Chercher une commune..." />
                            <CommandList>
                              <CommandEmpty>Aucune commune trouvée.</CommandEmpty>
                              <CommandGroup>
                                {communesList.map((c) => (
                                  <CommandItem
                                    key={c.id}
                                    value={c.nom}
                                    onSelect={() => {
                                      handleSelectChange('commune', c.nom);
                                      setCommuneSearchOpen(false);
                                    }}
                                    className="cursor-pointer"
                                  >
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        formData.commune === c.nom ? "opacity-100" : "opacity-0"
                                      )}
                                    />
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
                  <div className="grid gap-2">
                    <Label htmlFor="adresse">Adresse (Facultatif)</Label>
                    <Input id="adresse" value={formData.adresse} onChange={handleInputChange} placeholder="Ex: 123 Rue" className="rounded-xl" />
                  </div>

                  {/* Media Inputs (Commentés comme demandé) */}
                  {/*
                  <div className="grid gap-2">
                    <Label htmlFor="image">Image (Optionnel)</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="image"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setFormData(prev => ({ ...prev, image: file }));
                        }}
                        className="rounded-xl file:text-primary file:font-semibold"
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="video">Vidéo (Optionnel)</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="video"
                        type="file"
                        accept="video/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setFormData(prev => ({ ...prev, video: file }));
                        }}
                        className="rounded-xl file:text-primary file:font-semibold"
                      />
                    </div>
                  </div>
                  */}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="categorie">Catégorie <span className="text-destructive">*</span></Label>
                      <Select onValueChange={(v) => handleSelectChange('categorie', v)} defaultValue={formData.categorie}>
                        <SelectTrigger className="rounded-xl">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="location">Location</SelectItem>
                          <SelectItem value="vente">Vente</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="type_maison">Type <span className="text-destructive">*</span></Label>
                      <Select onValueChange={(v) => handleSelectChange('type_maison', v)} value={formData.type_maison}>
                        <SelectTrigger className="rounded-xl">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Appartement">Appartement</SelectItem>
                          <SelectItem value="Maison">Maison</SelectItem>
                          <SelectItem value="Magasin">Magasin</SelectItem>
                          <SelectItem value="Villa">Villa</SelectItem>
                          <SelectItem value="Duplex">Duplex</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="superficie">Superficie (m²)</Label>
                      <Input id="superficie" type="number" value={formData.superficie} onChange={handleInputChange} placeholder="65" required className="rounded-xl" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="prix">Loyer (FCFA) <span className="text-destructive">*</span></Label>
                      <Input id="prix" type="number" value={formData.prix} onChange={handleInputChange} placeholder="120000" required className="rounded-xl" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="mois_caution">Caution (Mois)</Label>
                    <Input id="mois_caution" type="number" value={formData.mois_caution} onChange={handleInputChange} placeholder="Ex: 2" className="rounded-xl" />
                    {formData.prix && formData.mois_caution && (
                      <p className="text-sm font-medium text-primary mt-1">Caution Totale: {(Number(formData.prix) * Number(formData.mois_caution)).toLocaleString()} FCFA</p>
                    )}
                  </div>
                  {/* Statut forcé à libre */}
                  <input type="hidden" id="statut" value="libre" />
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">
                    Annuler
                  </Button>
                  <Button type="submit" disabled={isSubmitting} className="rounded-xl bg-primary">
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Ajout en cours...
                      </>
                    ) : (
                      "Ajouter"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center bg-card p-4 rounded-2xl border border-border/50 shadow-sm">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 rounded-xl bg-background"
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[150px] rounded-xl bg-background">
              <SelectValue placeholder="Catégorie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes Catégories</SelectItem>
              <SelectItem value="location">Location</SelectItem>
              <SelectItem value="vente">Vente</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedVille} onValueChange={(value) => {
            setSelectedVille(value);
            setSelectedCommune("all");
          }}>
            <SelectTrigger className="w-[180px] rounded-xl bg-background">
              <SelectValue placeholder="Toutes les villes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les villes</SelectItem>
              {villes.map((ville) => (
                <SelectItem key={ville} value={ville}>{ville}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={selectedCommune}
            onValueChange={setSelectedCommune}
            disabled={selectedVille === "all"}
          >
            <SelectTrigger className="w-[180px] rounded-xl bg-background">
              <SelectValue placeholder="Toutes les communes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les communes</SelectItem>
              {communes.map((commune) => (
                <SelectItem key={commune} value={commune}>{commune}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs value={statusFilter} onValueChange={setStatusFilter} className="space-y-4">
        <TabsList className="bg-muted/50 p-1 rounded-xl w-full grid grid-cols-3">
          <TabsTrigger value="libre" className="rounded-lg">Logements Libres</TabsTrigger>
          <TabsTrigger value="occupe" className="rounded-lg">Logements Occupés (Prises)</TabsTrigger>
          <TabsTrigger value="tous" className="rounded-lg">Tous</TabsTrigger>
        </TabsList>

        <TabsContent value={statusFilter} className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProperties.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center p-12 text-center text-muted-foreground bg-muted/20 rounded-2xl border border-dashed border-border">
                <Home className="h-12 w-12 mb-4 opacity-20" />
                <p>Aucun logement trouvé pour ce filtre.</p>
              </div>
            ) : (
              filteredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onViewDetails={(p) => { setSelectedLogement(p); setDetailsOpen(true); }}
                />
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-2xl max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleEditSubmit}>
            <DialogHeader>
              <DialogTitle>Modifier le logement</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-proprietaire">Propriétaire <span className="text-destructive">*</span></Label>
                <Popover open={ownerSearchOpen} onOpenChange={setOwnerSearchOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={ownerSearchOpen}
                      className="justify-between rounded-xl font-normal"
                    >
                      {formData.proprietaire_id
                        ? proprietaires.find((p) => p.id.toString() === formData.proprietaire_id)?.nom_complet
                        : "Rechercher un propriétaire..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[400px] p-0 rounded-xl shadow-xl border-border/50">
                    <Command className="rounded-xl">
                      <CommandInput placeholder="Taper le nom du propriétaire..." />
                      <CommandList>
                        <CommandEmpty>Aucun propriétaire trouvé.</CommandEmpty>
                        <CommandGroup>
                          {proprietaires.map((p) => (
                            <CommandItem
                              key={p.id}
                              value={p.nom_complet}
                              onSelect={() => {
                                handleSelectChange('proprietaire_id', p.id.toString());
                                setOwnerSearchOpen(false);
                              }}
                              className="flex items-center justify-between py-2 px-4 cursor-pointer"
                            >
                              <div className="flex flex-col">
                                <span className="font-bold">{p.nom_complet}</span>
                                <span className="text-xs text-muted-foreground">{p.contact} • {p.ville}</span>
                              </div>
                              <Check
                                className={cn(
                                  "ml-auto h-4 w-4",
                                  formData.proprietaire_id === p.id.toString() ? "opacity-100" : "opacity-0"
                                )}
                              />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="edit-titre">Titre <span className="text-destructive">*</span></Label>
                <Input id="titre" value={formData.titre} onChange={handleInputChange} required className="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-ville">Ville <span className="text-destructive">*</span></Label>
                  <Popover open={villeSearchOpen} onOpenChange={setVilleSearchOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={villeSearchOpen}
                        className="justify-between rounded-xl font-normal"
                      >
                        {formData.ville || "Rechercher une ville..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[200px] p-0 rounded-xl shadow-xl border-border/50">
                      <Command className="rounded-xl">
                        <CommandInput placeholder="Chercher une ville..." />
                        <CommandList>
                          <CommandEmpty>Aucune ville trouvée.</CommandEmpty>
                          <CommandGroup>
                            {villesList.map((v) => (
                              <CommandItem
                                key={v.id}
                                value={v.nom}
                                onSelect={() => {
                                  handleSelectChange('ville', v.nom);
                                  handleSelectChange('commune', ''); // Reset commune when ville changes
                                  setVilleSearchOpen(false);
                                }}
                                className="cursor-pointer"
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    formData.ville === v.nom ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                {v.nom}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-commune">Commune <span className="text-destructive">*</span></Label>
                  <Popover open={communeSearchOpen} onOpenChange={setCommuneSearchOpen}>
                    <PopoverTrigger asChild disabled={!formData.ville}>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={communeSearchOpen}
                        className="justify-between rounded-xl font-normal"
                      >
                        {formData.commune || "Rechercher une commune..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[200px] p-0 rounded-xl shadow-xl border-border/50">
                      <Command className="rounded-xl">
                        <CommandInput placeholder="Chercher une commune..." />
                        <CommandList>
                          <CommandEmpty>Aucune commune trouvée.</CommandEmpty>
                          <CommandGroup>
                            {communesList.map((c) => (
                              <CommandItem
                                key={c.id}
                                value={c.nom}
                                onSelect={() => {
                                  handleSelectChange('commune', c.nom);
                                  setCommuneSearchOpen(false);
                                }}
                                className="cursor-pointer"
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    formData.commune === c.nom ? "opacity-100" : "opacity-0"
                                  )}
                                />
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
              <div className="grid gap-2">
                <Label htmlFor="edit-adresse">Adresse (Facultatif)</Label>
                <Input id="adresse" value={formData.adresse} onChange={handleInputChange} className="rounded-xl" />
              </div>

              {/* Media Inputs (Commentés) */}
              {/* 
                <div className="grid gap-2">
                  <Label htmlFor="edit-image">Image (Optionnel)</Label>
                  <Input id="edit-image" type="file" accept="image/*" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setFormData(prev => ({ ...prev, image: file }));
                  }} className="rounded-xl" />
                </div>
                */}

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-categorie">Catégorie <span className="text-destructive">*</span></Label>
                  <Select onValueChange={(v) => handleSelectChange('categorie', v)} value={formData.categorie}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="location">Location</SelectItem>
                      <SelectItem value="vente">Vente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-type">Type <span className="text-destructive">*</span></Label>
                  <Select onValueChange={(v) => handleSelectChange('type_maison', v)} value={formData.type_maison}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Appartement">Appartement</SelectItem>
                      <SelectItem value="Maison">Maison</SelectItem>
                      <SelectItem value="Magasin">Magasin</SelectItem>
                      <SelectItem value="Villa">Villa</SelectItem>
                      <SelectItem value="Duplex">Duplex</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-superficie">Superficie (m²)</Label>
                  <Input id="superficie" type="number" value={formData.superficie} onChange={handleInputChange} required className="rounded-xl" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-prix">Loyer (FCFA) <span className="text-destructive">*</span></Label>
                  <Input id="prix" type="number" value={formData.prix} onChange={handleInputChange} required className="rounded-xl" />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-mois_caution">Caution (Mois)</Label>
                <Input id="mois_caution" type="number" value={formData.mois_caution} onChange={handleInputChange} className="rounded-xl" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-statut">Statut <span className="text-destructive">*</span></Label>
                <Select onValueChange={(v) => handleSelectChange('statut', v)} value={formData.statut}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="libre">Libre</SelectItem>
                    <SelectItem value="occupé">Occupé</SelectItem>
                    <SelectItem value="vendu">Vendu</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)} className="rounded-xl">
                Annuler
              </Button>
              <Button type="submit" disabled={isSubmitting} className="rounded-xl">
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Enregistrer"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="sm:max-w-[700px] rounded-2xl max-h-[90vh] overflow-y-auto">
          {selectedLogement && (
            <>
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-muted mb-4 relative flex items-center justify-center">
                {selectedLogement.image ? (
                  <img
                    src={selectedLogement.image?.startsWith('http') ? selectedLogement.image : `${import.meta.env.VITE_API_BASE_URL}/storage/${selectedLogement.image}`}
                    alt={selectedLogement.titre}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      const parent = e.currentTarget.parentElement;
                      if (parent) {
                        parent.innerHTML = '<div class="flex flex-col items-center justify-center text-muted-foreground/30"><svg class="h-24 w-24 mb-2" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg><span class="text-sm font-medium uppercase tracking-widest">Aucune Image</span></div>';
                      }
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-muted-foreground/30">
                    <Home className="h-24 w-24 mb-2" />
                    <span className="text-sm font-medium uppercase tracking-widest">Aucune Image</span>
                  </div>
                )}
              </div>



              <div className="grid gap-4 text-base p-2">

                {/* En-tête (Titre et Localisation) */}
                <div className="mb-2">
                  <h2 className="text-2xl font-black text-foreground">{selectedLogement.titre}</h2>
                  <p className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {selectedLogement.adresse}, {selectedLogement.commune}, {selectedLogement.ville}
                  </p>
                </div>

                {/* 1. Propriétaire */}
                <div className="flex flex-col gap-1 border-b border-border/50 pb-3">
                  <span className="font-bold text-muted-foreground uppercase text-xs tracking-wider">Propriétaire</span>
                  <span className="font-medium text-lg flex items-center gap-2 text-foreground">
                    {selectedLogement.proprietaire?.nom_complet || "N/A"}
                  </span>
                </div>

                {/* 2. Loyer */}
                <div className="flex flex-col gap-1 border-b border-border/50 pb-3">
                  <span className="font-bold text-muted-foreground uppercase text-xs tracking-wider">Loyer</span>
                  <span className="font-medium text-lg text-primary">
                    {Number(selectedLogement.prix).toLocaleString()} FCFA
                  </span>
                </div>

                {/* 3. Caution / Avance */}
                {selectedLogement.categorie === 'location' && (
                  <div className="flex flex-col gap-1 border-b border-border/50 pb-3">
                    <span className="font-bold text-muted-foreground uppercase text-xs tracking-wider">Conditions</span>
                    <div className="flex flex-col gap-2 mt-1">
                      {selectedLogement.mois_caution && (
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Caution :</span>
                          <span className="text-muted-foreground">{Number(selectedLogement.prix).toLocaleString()} x {selectedLogement.mois_caution} = </span>
                          <span className="font-bold text-foreground">{(Number(selectedLogement.prix) * selectedLogement.mois_caution).toLocaleString()} FCFA</span>
                        </div>
                      )}
                      {selectedLogement.mois_avance && (
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Avance :</span>
                          <span className="text-muted-foreground">{Number(selectedLogement.prix).toLocaleString()} x {selectedLogement.mois_avance} = </span>
                          <span className="font-bold text-foreground">{(Number(selectedLogement.prix) * selectedLogement.mois_avance).toLocaleString()} FCFA</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 4. Détails Logement */}
                <div className="flex flex-col gap-1 border-b border-border/50 pb-3">
                  <span className="font-bold text-muted-foreground uppercase text-xs tracking-wider">Détails du bien</span>
                  <div className="flex items-center gap-6 mt-1">
                    <div className="flex flex-col">
                      <span className="text-sm text-muted-foreground">Pièces</span>
                      <span className="font-bold text-lg">{selectedLogement.nombre_pieces || 0}</span>
                    </div>
                    {selectedLogement.nombre_douches && (
                      <div className="flex flex-col">
                        <span className="text-sm text-muted-foreground">Douches</span>
                        <span className="font-bold text-lg">{selectedLogement.nombre_douches}</span>
                      </div>
                    )}
                    {selectedLogement.nombre_cuisines && (
                      <div className="flex flex-col">
                        <span className="text-sm text-muted-foreground">Cuisines</span>
                        <span className="font-bold text-lg">{selectedLogement.nombre_cuisines}</span>
                      </div>
                    )}
                    <div className="flex flex-col">
                      <span className="text-sm text-muted-foreground">Superficie</span>
                      <span className="font-bold text-lg">{selectedLogement.superficie} m²</span>
                    </div>
                  </div>
                </div>

                {/* 5. Localisation */}
                <div className="flex flex-col gap-1 pt-1">
                  <span className="font-bold text-muted-foreground uppercase text-xs tracking-wider">Localisation</span>
                  <span className="font-medium text-lg text-foreground">
                    {selectedLogement.ville}, {selectedLogement.commune}
                  </span>
                  <span className="text-sm text-muted-foreground">{selectedLogement.adresse}</span>
                </div>

              </div>
            </>
          )}
          <DialogFooter>
            <Button onClick={() => setDetailsOpen(false)} className="rounded-xl w-full sm:w-auto">Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Options Dialog */}
      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Exporter la liste des logements</DialogTitle>
            <DialogDescription>
              Choisissez les filtres pour générer le PDF.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Ville</Label>
              <Select value={exportVille} onValueChange={setExportVille}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Toutes les villes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les villes</SelectItem>
                  {villes.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Commune</Label>
              <Select
                value={exportCommune}
                onValueChange={setExportCommune}
                disabled={exportVille === "all"}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="Toutes les communes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les communes</SelectItem>
                  {properties.filter(p => p.ville === exportVille).map(p => p.commune).filter((v, i, a) => a.indexOf(v) === i && v).map(c => (
                    <SelectItem key={c} value={c!}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExportOpen(false)} className="rounded-xl">Annuler</Button>
            <Button onClick={handleExportPdf} className="rounded-xl">
              <Download className="mr-2 h-4 w-4" />
              Télécharger
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer "{selectedLogement?.titre}" ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)} className="rounded-xl">
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm} className="rounded-xl">
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div >
  );
}
