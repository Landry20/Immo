import { useState, useEffect } from "react";
import { Plus, Search, Download, RefreshCw, Edit, Trash2, Loader2 } from "lucide-react";
import jsPDF from "jspdf";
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
import { toast } from "@/hooks/use-toast";
import { prestationsApi, logementsApi, lokatairesApi, Prestation, Logement, Lokataire } from "@/lib/api";

export default function Paiements() {
  const [prestations, setPrestations] = useState<Prestation[]>([]);
  const [logements, setLogements] = useState<Logement[]>([]);
  const [locataires, setLocataires] = useState<Lokataire[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVille, setSelectedVille] = useState<string>("all");
  const [selectedCommune, setSelectedCommune] = useState<string>("all");
  const [selectedLogementFilter, setSelectedLogementFilter] = useState<string>("all");

  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedPaiement, setSelectedPaiement] = useState<Prestation | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Data
  const [formData, setFormData] = useState({
    logement_id: "",
    lokataire_id: "",
    montant: "",
    date_entree: "",
    statut: "actif"
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [allPrestations, allLogements, allLocataires] = await Promise.all([
        prestationsApi.getAll(),
        logementsApi.getAll(),
        lokatairesApi.getAll()
      ]);
      setPrestations(allPrestations);
      setLogements(allLogements);
      setLocataires(allLocataires);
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
  }, []);

  const villes = Array.from(new Set(prestations.map(p => p.logement?.ville).filter(Boolean)));
  const communes = selectedVille === "all"
    ? []
    : Array.from(new Set(prestations.filter(p => p.logement?.ville === selectedVille).map(p => p.logement?.commune).filter(Boolean)));
  const uniqueLogements = Array.from(new Set(prestations.map(p => p.logement?.titre).filter(Boolean)));

  const filteredPrestations = prestations.filter((prestation) => {
    const matchSearch = (prestation.lokataire?.nom_complet || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (prestation.logement?.titre || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchVille = selectedVille === "all" || prestation.logement?.ville === selectedVille;
    const matchCommune = selectedCommune === "all" || prestation.logement?.commune === selectedCommune;
    const matchLogement = selectedLogementFilter === "all" || prestation.logement?.titre === selectedLogementFilter;
    return matchSearch && matchVille && matchCommune && matchLogement;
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
    setIsSubmitting(true);

    // Auto-find proprietaire_id based on selected logement
    const selectedLogement = logements.find(l => l.id.toString() === formData.logement_id);
    if (!selectedLogement) {
      toast({
        title: "Erreur",
        description: "Logement invalide.",
        variant: "destructive"
      });
      setIsSubmitting(false);
      return;
    }

    try {
      await prestationsApi.create({
        logement_id: parseInt(formData.logement_id),
        lokataire_id: parseInt(formData.lokataire_id),
        proprietaire_id: selectedLogement.proprietaire_id,
        montant: parseFloat(formData.montant),
        date_entree: formData.date_entree,
        statut: formData.statut as any
      });

      toast({
        title: "Paiement enregistré",
        description: "Le paiement a été enregistré avec succès.",
        className: "bg-success text-white border-none"
      });
      setOpen(false);
      fetchData();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de l'enregistrement.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (prestation: Prestation) => {
    setSelectedPaiement(prestation);
    setFormData({
      logement_id: prestation.logement_id.toString(),
      lokataire_id: prestation.lokataire_id.toString(),
      montant: prestation.montant.toString(),
      date_entree: prestation.date_entree.split('T')[0], // Assuming ISO format
      statut: prestation.statut
    });
    setEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPaiement) return;
    setIsSubmitting(true);
    try {
      await prestationsApi.update(selectedPaiement.id, {
        montant: parseFloat(formData.montant),
        date_entree: formData.date_entree,
        statut: formData.statut as any
      });
      toast({
        title: "Paiement modifié",
        description: "Le paiement a été modifié avec succès.",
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

  const handleDelete = (prestation: Prestation) => {
    setSelectedPaiement(prestation);
    setDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedPaiement) return;
    try {
      await prestationsApi.delete(selectedPaiement.id);
      toast({
        title: "Paiement supprimé",
        description: "Le paiement a été supprimé avec succès.",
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

  const handleDownloadReceipt = (prestation: Prestation) => {
    const doc = new jsPDF();

    doc.setFontSize(20);
    doc.text("REÇU DE PAIEMENT", 105, 20, { align: "center" });

    doc.setFontSize(12);
    doc.text(`N° Prestation: ${prestation.id}`, 20, 40);
    doc.text(`Locataire: ${prestation.lokataire?.nom_complet || "N/A"}`, 20, 50);
    doc.text(`Logement: ${prestation.logement?.titre || "N/A"}`, 20, 60);
    doc.text(`Montant: ${prestation.montant.toLocaleString()} FCFA`, 20, 70);
    doc.text(`Date: ${new Date(prestation.date_entree).toLocaleDateString("fr-FR")}`, 20, 80);
    doc.text(`Statut: ${prestation.statut}`, 20, 90);

    doc.setFontSize(10);
    doc.text("Merci pour votre paiement", 105, 280, { align: "center" });

    doc.save(`recu-prestation-${prestation.id}.pdf`);

    toast({
      title: "Reçu téléchargé",
      description: "Le reçu PDF a été téléchargé avec succès.",
      className: "bg-success text-white border-none"
    });
  };

  if (loading) {
    return <div className="flex h-[50vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-foreground">Paiements</h1>
          <p className="text-muted-foreground mt-1 font-medium">
            Suivez les paiements et générez les reçus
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
                Enregistrer un paiement
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] rounded-2xl">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>Enregistrer un paiement</DialogTitle>
                  <DialogDescription>
                    Remplissez les informations du paiement (Création de Prestation)
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="logement">Logement</Label>
                    <Select onValueChange={(v) => handleSelectChange('logement_id', v)}>
                      <SelectTrigger id="logement" className="rounded-xl">
                        <SelectValue placeholder="Sélectionner un logement" />
                      </SelectTrigger>
                      <SelectContent>
                        {logements.map(l => (
                          <SelectItem key={l.id} value={l.id.toString()}>{l.titre}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="locataire">Locataire</Label>
                    <Select onValueChange={(v) => handleSelectChange('lokataire_id', v)}>
                      <SelectTrigger id="locataire" className="rounded-xl">
                        <SelectValue placeholder="Sélectionner un locataire" />
                      </SelectTrigger>
                      <SelectContent>
                        {locataires.map(l => (
                          <SelectItem key={l.id} value={l.id.toString()}>{l.nom_complet}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="montant">Montant (FCFA)</Label>
                    <Input id="montant" type="number" value={formData.montant} onChange={handleInputChange} placeholder="Ex: 150000" required className="rounded-xl" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="date_entree">Date de paiement / Entrée</Label>
                    <Input id="date_entree" type="date" value={formData.date_entree} onChange={handleInputChange} required className="rounded-xl" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="statut">Statut</Label>
                    <Select onValueChange={(v) => handleSelectChange('statut', v)} defaultValue="actif">
                      <SelectTrigger id="statut" className="rounded-xl">
                        <SelectValue placeholder="Sélectionner le statut" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="actif">Actif (Payé)</SelectItem>
                        <SelectItem value="en_attente">En attente</SelectItem>
                      </SelectContent>
                    </Select>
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
          <Select value={selectedLogementFilter} onValueChange={setSelectedLogementFilter}>
            <SelectTrigger className="w-[180px] rounded-xl bg-background">
              <SelectValue placeholder="Tous les logements" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les logements</SelectItem>
              {uniqueLogements.map((log) => (
                <SelectItem key={log} value={log as string}>{log as string}</SelectItem>
              ))}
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
                <SelectItem key={ville as string} value={ville as string}>{ville as string}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50 border-b border-border/50">
              <TableHead className="font-bold text-muted-foreground">ID Prestation</TableHead>
              <TableHead className="font-bold text-muted-foreground">Locataire</TableHead>
              <TableHead className="font-bold text-muted-foreground">Logement</TableHead>
              <TableHead className="font-bold text-muted-foreground">Ville / Commune</TableHead>
              <TableHead className="font-bold text-muted-foreground">Date</TableHead>
              <TableHead className="font-bold text-muted-foreground">Montant</TableHead>
              <TableHead className="font-bold text-muted-foreground">Statut</TableHead>
              <TableHead className="font-bold text-muted-foreground text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPrestations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  Aucun paiement trouvé.
                </TableCell>
              </TableRow>
            ) : (
              filteredPrestations.map((paiement) => (
                <TableRow key={paiement.id} className="hover:bg-muted/30 border-b border-border/30">
                  <TableCell className="font-bold text-foreground">
                    #{paiement.id}
                  </TableCell>
                  <TableCell className="text-foreground">{paiement.lokataire?.nom_complet || "N/A"}</TableCell>
                  <TableCell className="text-sm text-foreground">{paiement.logement?.titre || "N/A"}</TableCell>
                  <TableCell className="text-sm">
                    <div className="text-foreground font-medium">{paiement.logement?.ville || "N/A"}</div>
                    <div className="text-muted-foreground text-xs">{paiement.logement?.commune}</div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(paiement.date_entree).toLocaleDateString("fr-FR")}
                  </TableCell>
                  <TableCell className="font-black text-foreground">
                    {paiement.montant?.toLocaleString()} FCFA
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="default"
                      className={`rounded-lg ${paiement.statut === "actif"
                          ? "bg-success/10 text-success hover:bg-success/20"
                          : "bg-warning/10 text-warning hover:bg-warning/20"
                        }`}
                    >
                      {paiement.statut === "actif" ? "Payé" : "En attente"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {paiement.statut === "actif" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="gap-2 h-8 rounded-lg"
                          onClick={() => handleDownloadReceipt(paiement)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2 h-8 rounded-lg"
                        onClick={() => handleEdit(paiement)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2 h-8 rounded-lg text-destructive hover:text-destructive"
                        onClick={() => handleDelete(paiement)}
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
              <DialogTitle>Modifier le paiement</DialogTitle>
              <DialogDescription>
                Modifiez les informations du paiement
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-montant">Montant (FCFA)</Label>
                <Input id="montant" type="number" value={formData.montant} onChange={handleInputChange} required className="rounded-xl" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-date">Date du paiement</Label>
                <Input id="date_entree" type="date" value={formData.date_entree} onChange={handleInputChange} required className="rounded-xl" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-statut">Statut</Label>
                <Select onValueChange={(v) => handleSelectChange('statut', v)} value={formData.statut}>
                  <SelectTrigger id="edit-statut" className="rounded-xl">
                    <SelectValue placeholder={selectedPaiement?.statut} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="actif">Actif (Payé)</SelectItem>
                    <SelectItem value="en_attente">En attente</SelectItem>
                  </SelectContent>
                </Select>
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
              Êtes-vous sûr de vouloir supprimer ce paiement ? Cette action est irréversible.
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
