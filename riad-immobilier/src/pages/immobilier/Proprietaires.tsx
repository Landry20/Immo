import { useState, useEffect } from "react";
import { Plus, Search, Phone, Building2, RefreshCw, Edit, Trash2, Loader2, CreditCard, Eye, ArrowLeft, MapPin, UsersRound, History as HistoryIcon, Download } from "lucide-react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { proprietairesApi } from "@/services/ProprietaireService";
import type { Proprietaire } from "@/services/ProprietaireService";
import type { Logement } from "@/services/LogementService";
import { historiqueApi } from "@/services/HistoriqueService";
import type { HistoriqueItem } from "@/services/HistoriqueService";
import { apiClient } from "@/services/apiClient";
import { geographyApi } from "@/services/GeographyService";

export default function Proprietaires() {
  const [view, setView] = useState<'list' | 'details'>('list');
  const [proprietaires, setProprietaires] = useState<Proprietaire[]>([]);
  const [selectedVilleDetail, setSelectedVilleDetail] = useState<string>("all");
  const [selectedCommuneDetail, setSelectedCommuneDetail] = useState<string>("all");
  const [ownerHistory, setOwnerHistory] = useState<HistoriqueItem[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVille, setSelectedVille] = useState<string>("all");
  const [selectedCommune, setSelectedCommune] = useState<string>("all");

  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedProprietaire, setSelectedProprietaire] = useState<Proprietaire | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState<any>({
    nom_complet: "",
    email: "",
    contact: "",
    ville: "",
    commune: "",
    type_piece: "CNI",
    numero_piece_identite: "",
    photo_piece_recto: null,
    photo_piece_verso: null
  });

  const fetchProprietaires = async () => {
    setLoading(true);
    try {
      const data = await proprietairesApi.getAll();
      setProprietaires(data);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les propriétaires.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchProprietaireDetails = async (id: number) => {
    try {
      const data = await proprietairesApi.getById(id);
      setSelectedProprietaire(data);
    } catch (error) {
      console.error("Erreur détails proprio:", error);
    }
  };

  const handleExportPdf = async () => {
    if (!selectedProprietaire) return;
    try {
      const params = new URLSearchParams();
      params.append("proprietaire_id", selectedProprietaire.id.toString());
      if (selectedVilleDetail !== "all") params.append("ville", selectedVilleDetail);
      if (selectedCommuneDetail !== "all") params.append("commune", selectedCommuneDetail);

      const response = await apiClient.get(`/logements/export/pdf?${params.toString()}`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `biens_${selectedProprietaire.nom_complet.replace(/\s+/g, '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast({
        title: "Erreur export",
        description: "Impossible de générer le PDF.",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    fetchProprietaires();
  }, []);

  useEffect(() => {
    const fetchHistory = async () => {
      if (view === 'details' && selectedProprietaire) {
        setIsHistoryLoading(true);
        try {
          const history = await historiqueApi.getAll();
          // On filtre grossièrement par le nom du propriétaire dans la description ou les métadonnées
          const filtered = history.filter(h =>
            h.description.toLowerCase().includes(selectedProprietaire.nom_complet.toLowerCase()) ||
            (h.metadata && h.metadata.proprietaire_id === selectedProprietaire.id)
          );
          setOwnerHistory(filtered);
        } catch (error) {
          console.error("Erreur historique:", error);
        } finally {
          setIsHistoryLoading(false);
        }
      }
    };
    fetchHistory();
  }, [view, selectedProprietaire]);

  const villes = Array.from(new Set(proprietaires.map(p => p.ville).filter(Boolean)));
  const communes = selectedVille === "all"
    ? []
    : Array.from(new Set(proprietaires.filter(p => p.ville === selectedVille).map(p => p.commune).filter(Boolean)));

  const filteredProprietaires = proprietaires.filter((proprio) => {
    const matchSearch = proprio.nom_complet?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proprio.contact?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proprio.numero_piece_identite?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proprio.ville?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proprio.commune?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchVille = selectedVille === "all" || proprio.ville === selectedVille;
    const matchCommune = selectedCommune === "all" || proprio.commune === selectedCommune;
    return matchSearch && matchVille && matchCommune;
  });

  const handleRefresh = () => {
    fetchProprietaires();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value, files } = e.target;
    if (files) {
      setFormData(prev => ({ ...prev, [id]: files[0] }));
    } else {
      setFormData(prev => ({ ...prev, [id === 'nom' ? 'nom_complet' : id === 'telephone' ? 'contact' : id]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== "") {
          data.append(key, formData[key]);
        }
      });

      await proprietairesApi.create(data);
      toast({
        title: "Propriétaire ajouté",
        description: "Le propriétaire a été ajouté avec succès.",
        className: "bg-success text-white border-none"
      });
      setOpen(false);
      fetchProprietaires();
      setFormData({
        nom_complet: "",
        email: "",
        contact: "",
        ville: "",
        commune: "",
        type_piece: "CNI",
        numero_piece_identite: "",
        photo_piece_recto: null,
        photo_piece_verso: null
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

  const handleEdit = (proprietaire: Proprietaire) => {
    setSelectedProprietaire(proprietaire);
    setFormData({
      nom_complet: proprietaire.nom_complet,
      email: proprietaire.email || "",
      contact: proprietaire.contact,
      ville: proprietaire.ville || "",
      commune: proprietaire.commune || "",
      type_piece: proprietaire.type_piece || "CNI",
      numero_piece_identite: proprietaire.numero_piece_identite || "",
      photo_piece_recto: null,
      photo_piece_verso: null
    });
    setEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProprietaire) return;
    setIsSubmitting(true);
    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== "") {
          data.append(key, formData[key]);
        }
      });
      data.append('_method', 'PUT');

      await proprietairesApi.update(selectedProprietaire.id, data);
      toast({
        title: "Propriétaire modifié",
        description: "Le propriétaire a été modifié avec succès.",
        className: "bg-success text-white border-none"
      });
      setEditOpen(false);
      fetchProprietaires();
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

  const handleDelete = (proprietaire: Proprietaire) => {
    setSelectedProprietaire(proprietaire);
    setDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedProprietaire) return;
    try {
      await proprietairesApi.delete(selectedProprietaire.id);
      toast({
        title: "Propriétaire supprimé",
        description: "Le propriétaire a été supprimé avec succès.",
      });
      fetchProprietaires();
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

  if (view === 'details' && selectedProprietaire) {
    const allLogements = selectedProprietaire.logements || [];
    const ownerLogements = allLogements.filter(l => {
      const matchVille = selectedVilleDetail === "all" || l.ville === selectedVilleDetail;
      const matchCommune = selectedCommuneDetail === "all" || l.commune === selectedCommuneDetail;
      return matchVille && matchCommune;
    });

    const villesDetail = Array.from(new Set(allLogements.map(l => l.ville)));
    const communesDetail = selectedVilleDetail === "all"
      ? []
      : Array.from(new Set(allLogements.filter(l => l.ville === selectedVilleDetail).map(l => l.commune || "")));

    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => {
              setView('list');
              setSelectedVilleDetail("all");
              setSelectedCommuneDetail("all");
            }} className="rounded-xl">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-black text-foreground">{selectedProprietaire.nom_complet}</h1>
              <p className="text-muted-foreground font-medium">Détails et activités du propriétaire</p>
            </div>
          </div>
          <Button onClick={handleExportPdf} variant="outline" className="gap-2 rounded-xl border-dashed border-primary/50 text-primary hover:bg-primary/5 self-start sm:self-center">
            <Download className="h-4 w-4" />
            Exporter Biens PDF
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="rounded-2xl border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <UsersRound className="h-5 w-5 text-primary" />
                Informations Générales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Contact</p>
                <p className="font-medium flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  {selectedProprietaire.contact}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Pièce d'identité</p>
                <p className="font-medium flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  {selectedProprietaire.numero_piece_identite}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Localisation</p>
                <p className="font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  {selectedProprietaire.ville}, {selectedProprietaire.commune}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/50 shadow-sm md:col-span-2">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" />
                  Biens Immobiliers ({ownerLogements.length})
                </CardTitle>
                <div className="flex gap-2">
                  <Select value={selectedVilleDetail} onValueChange={(v) => {
                    setSelectedVilleDetail(v);
                    setSelectedCommuneDetail("all");
                  }}>
                    <SelectTrigger className="w-[140px] h-8 text-xs rounded-lg">
                      <SelectValue placeholder="Ville" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les villes</SelectItem>
                      {villesDetail.map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Select value={selectedCommuneDetail} onValueChange={setSelectedCommuneDetail} disabled={selectedVilleDetail === "all"}>
                    <SelectTrigger className="w-[140px] h-8 text-xs rounded-lg">
                      <SelectValue placeholder="Commune" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les communes</SelectItem>
                      {communesDetail.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {ownerLogements.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  Aucun bien ne correspond aux filtres.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {ownerLogements.map(logement => (
                    <div key={logement.id} className="p-3 rounded-xl border border-border/50 hover:bg-muted/30 transition-colors">
                      <p className="font-bold text-sm line-clamp-1">{logement.titre}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-muted-foreground">{logement.ville}, {logement.commune}</span>
                        <Badge variant={logement.statut === 'libre' ? 'default' : 'secondary'} className="text-[10px] uppercase font-bold">
                          {logement.statut}
                        </Badge>
                      </div>
                      <p className="text-[10px] text-primary font-bold mt-1">
                        {Number(logement.prix).toLocaleString()} FCFA
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border/50 shadow-sm md:col-span-1">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <HistoryIcon className="h-5 w-5 text-primary" />
                Activités Récentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isHistoryLoading ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : ownerHistory.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">Aucune activité récente.</p>
              ) : (
                <div className="space-y-4">
                  {ownerHistory.slice(0, 5).map(item => (
                    <div key={item.id} className="text-sm border-l-2 border-primary/30 pl-3 py-1">
                      <p className="font-medium text-foreground">{item.description}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {new Date(item.created_at).toLocaleDateString('fr-FR', {
                          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-foreground">Propriétaires</h1>
          <p className="text-muted-foreground mt-1 font-medium">
            Gérez vos relations avec les propriétaires
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleRefresh} variant="outline" className="gap-2 rounded-xl">
            <RefreshCw className="h-4 w-4" />
            Actualiser
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                <Plus className="h-4 w-4" />
                Ajouter un propriétaire
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] rounded-2xl">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>Ajouter un propriétaire</DialogTitle>
                  <DialogDescription>
                    Remplissez les informations du nouveau propriétaire
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="nom">Nom complet <span className="text-destructive">*</span></Label>
                    <Input id="nom" value={formData.nom_complet} onChange={handleInputChange} placeholder="Ex: Jean Dupont" required className="rounded-xl" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email <span className="text-destructive">*</span></Label>
                    <Input id="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="jean.dupont@email.com" required className="rounded-xl" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="telephone">Téléphone <span className="text-destructive">*</span></Label>
                    <Input id="telephone" type="tel" value={formData.contact} onChange={handleInputChange} placeholder="06 12 34 56 78" required className="rounded-xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="type_piece">Type de pièce <span className="text-destructive">*</span></Label>
                      <Select value={formData.type_piece} onValueChange={(v) => setFormData(p => ({ ...p, type_piece: v }))}>
                        <SelectTrigger className="rounded-xl">
                          <SelectValue placeholder="Choisir" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CNI">CNI</SelectItem>
                          <SelectItem value="Passeport">Passeport</SelectItem>
                          <SelectItem value="Permis de conduire">Permis</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="numero_piece_identite">Numéro <span className="text-destructive">*</span></Label>
                      <Input id="numero_piece_identite" value={formData.numero_piece_identite} onChange={handleInputChange} placeholder="Numéro" required className="rounded-xl" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="photo_piece_recto">Photo Recto (Facultatif)</Label>
                      <Input id="photo_piece_recto" type="file" onChange={handleInputChange} className="rounded-xl" accept="image/*" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="photo_piece_verso">Photo Verso (Facultatif)</Label>
                      <Input id="photo_piece_verso" type="file" onChange={handleInputChange} className="rounded-xl" accept="image/*" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="ville">Ville</Label>
                      <Input id="ville" value={formData.ville} onChange={handleInputChange} placeholder="Ex: Paris" className="rounded-xl" />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="commune">Commune</Label>
                      <Input id="commune" value={formData.commune} onChange={handleInputChange} placeholder="Ex: Paris 15e" className="rounded-xl" />
                    </div>
                  </div>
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

      <div className="rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50 border-b border-border/50">
              <TableHead className="font-bold text-muted-foreground">Nom & Pièce</TableHead>
              <TableHead className="font-bold text-muted-foreground">Contact</TableHead>
              <TableHead className="font-bold text-muted-foreground">Localisation</TableHead>
              <TableHead className="font-bold text-muted-foreground text-center">Logements</TableHead>
              <TableHead className="font-bold text-muted-foreground text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProprietaires.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  Aucun propriétaire trouvé.
                </TableCell>
              </TableRow>
            ) : (
              filteredProprietaires.map((proprio) => (
                <TableRow key={proprio.id} className="hover:bg-muted/30 border-b border-border/30">
                  <TableCell>
                    <p className="font-bold text-foreground">{proprio.nom_complet}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <CreditCard className="h-3 w-3" />
                      CNI: {proprio.numero_piece_identite || "N/A"}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Phone className="h-3 w-3 text-muted-foreground" />
                      <span>{proprio.contact}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    <div className="text-foreground font-medium">{proprio.ville}</div>
                    <div className="text-muted-foreground text-xs">{proprio.commune}</div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary" className="gap-1 rounded-lg bg-primary/10 text-primary hover:bg-primary/20">
                      <Building2 className="h-3 w-3" />
                      {proprio.logements_count || 0}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2 h-8 rounded-lg text-primary hover:text-primary hover:bg-primary/10"
                        onClick={() => {
                          setSelectedProprietaire(proprio);
                          fetchProprietaireDetails(proprio.id);
                          setView('details');
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2 h-8 rounded-lg"
                        onClick={() => handleEdit(proprio)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2 h-8 rounded-lg text-destructive hover:text-destructive"
                        onClick={() => handleDelete(proprio)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl">
          <form onSubmit={handleEditSubmit}>
            <DialogHeader>
              <DialogTitle>Modifier le propriétaire</DialogTitle>
              <DialogDescription>
                Modifiez les informations du propriétaire
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-nom">Nom complet <span className="text-destructive">*</span></Label>
                <Input id="nom" value={formData.nom_complet} onChange={handleInputChange} required className="rounded-xl" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-email">Email <span className="text-destructive">*</span></Label>
                <Input id="email" type="email" value={formData.email} onChange={handleInputChange} required className="rounded-xl" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-telephone">Téléphone <span className="text-destructive">*</span></Label>
                <Input id="telephone" type="tel" value={formData.contact} onChange={handleInputChange} required className="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-type_piece">Type de pièce</Label>
                  <Select value={formData.type_piece} onValueChange={(v) => setFormData(p => ({ ...p, type_piece: v }))}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="Choisir" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CNI">CNI</SelectItem>
                      <SelectItem value="Passeport">Passeport</SelectItem>
                      <SelectItem value="Permis de conduire">Permis</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-numero_piece_identite">Numéro</Label>
                  <Input id="numero_piece_identite" value={formData.numero_piece_identite} onChange={handleInputChange} required className="rounded-xl" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-photo_piece_recto">Photo Recto (Facultatif)</Label>
                  <Input id="photo_piece_recto" type="file" onChange={handleInputChange} className="rounded-xl" accept="image/*" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-photo_piece_verso">Photo Verso (Facultatif)</Label>
                  <Input id="photo_piece_verso" type="file" onChange={handleInputChange} className="rounded-xl" accept="image/*" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-ville">Ville</Label>
                  <Input id="ville" value={formData.ville} onChange={handleInputChange} className="rounded-xl" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-commune">Commune</Label>
                  <Input id="commune" value={formData.commune} onChange={handleInputChange} className="rounded-xl" />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)} className="rounded-xl">
                Annuler
              </Button>
              <Button type="submit" disabled={isSubmitting} className="rounded-xl">
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  "Enregistrer"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer "{selectedProprietaire?.nom_complet}" ? Cette action est irréversible.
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
    </div>
  );
}
