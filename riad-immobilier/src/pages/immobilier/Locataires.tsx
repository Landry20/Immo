import { useState, useEffect } from "react";
import { Plus, Search, Mail, Phone, Home, RefreshCw, Edit, Trash2, Loader2 } from "lucide-react";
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
import { lokatairesApi } from "@/services/LokataireService";
import type { Lokataire } from "@/services/LokataireService";

export default function Locataires() {
  const [locataires, setLocataires] = useState<Lokataire[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedLocataire, setSelectedLocataire] = useState<Lokataire | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Data - Matching actual database schema
  const [formData, setFormData] = useState({
    nom_complet: "",
    numero: "",
    email: "",
    carte_identite: "",
    numero_piece: "",
    photo: null as File | null,
    profession: ""
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const locs = await lokatairesApi.getAll();
      setLocataires(locs);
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

  const filteredLocataires = locataires.filter((locataire) => {
    const matchSearch = locataire.nom_complet?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      locataire.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      locataire.numero?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      locataire.profession?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchSearch;
  });

  const handleRefresh = () => {
    fetchData();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, photo: e.target.files![0] }));
    }
  };

  const handleSelectChange = (id: string, value: string) => {
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const data = new FormData();

      // Append required fields
      data.append('nom_complet', formData.nom_complet);
      data.append('numero', formData.numero);
      data.append('carte_identite', formData.carte_identite);
      data.append('numero_piece', formData.numero_piece);

      // Append optional fields only if present
      if (formData.email) data.append('email', formData.email);
      if (formData.profession) data.append('profession', formData.profession);
      if (formData.photo) data.append('photo', formData.photo);

      await lokatairesApi.create(data);
      toast({
        title: "Locataire ajouté",
        description: "Le locataire a été ajouté avec succès.",
        className: "bg-success text-white border-none"
      });
      setOpen(false);
      fetchData();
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

  const handleEdit = (locataire: Lokataire) => {
    setSelectedLocataire(locataire);
    setFormData({
      nom_complet: locataire.nom_complet,
      numero: locataire.numero,
      email: locataire.email || "",
      carte_identite: locataire.carte_identite,
      numero_piece: locataire.numero_piece,
      photo: null,
      profession: locataire.profession || ""
    });
    setEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLocataire) return;
    setIsSubmitting(true);
    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => data.append(key, (formData as any)[key]));
      data.append('_method', 'PUT');

      await lokatairesApi.update(selectedLocataire.id, data);
      toast({
        title: "Locataire modifié",
        description: "Le locataire a été modifié avec succès.",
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

  const handleDelete = (locataire: Lokataire) => {
    setSelectedLocataire(locataire);
    setDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedLocataire) return;
    try {
      await lokatairesApi.delete(selectedLocataire.id);
      toast({
        title: "Locataire supprimé",
        description: "Le locataire a été supprimé avec succès.",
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
          <h1 className="text-3xl font-black text-foreground">Locataires</h1>
          <p className="text-muted-foreground mt-1 font-medium">
            Gérez vos locataires et leurs baux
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
                Ajouter un locataire
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] rounded-2xl">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>Ajouter un locataire</DialogTitle>
                  <DialogDescription>
                    Remplissez les informations du nouveau locataire
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="nom_complet">Nom complet</Label>
                    <Input id="nom_complet" value={formData.nom_complet} onChange={handleInputChange} placeholder="Ex: Marie Dupont" required className="rounded-xl" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email <span className="text-destructive">*</span></Label>
                    <Input id="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="marie.d@email.com" required className="rounded-xl" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="numero">Téléphone</Label>
                    <Input id="numero" type="tel" value={formData.numero} onChange={handleInputChange} placeholder="+225 07 12 34 56 78" required className="rounded-xl" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="carte_identite">Type de carte</Label>
                      <Select value={formData.carte_identite} onValueChange={(v) => handleSelectChange('carte_identite', v)}>
                        <SelectTrigger className="rounded-xl">
                          <SelectValue placeholder="Choisir..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CNI">CNI</SelectItem>
                          <SelectItem value="Passeport">Passeport</SelectItem>
                          <SelectItem value="Permis">Permis de conduire</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="numero_piece">Numéro de pièce</Label>
                      <Input id="numero_piece" value={formData.numero_piece} onChange={handleInputChange} placeholder="Ex: CI123456789" required className="rounded-xl" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="profession">Profession</Label>
                    <Input id="profession" value={formData.profession} onChange={handleInputChange} placeholder="Ex: Ingénieur" className="rounded-xl" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="photo">Photo (optionnel)</Label>
                    <Input id="photo" type="file" accept="image/*" onChange={handleFileChange} className="rounded-xl" />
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
            placeholder="Rechercher par nom, email, téléphone, profession..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 rounded-xl bg-background"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border/50 bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50 border-b border-border/50">
              <TableHead className="font-bold text-muted-foreground">Nom</TableHead>
              <TableHead className="font-bold text-muted-foreground">Contact</TableHead>
              <TableHead className="font-bold text-muted-foreground">Carte d'identité</TableHead>
              <TableHead className="font-bold text-muted-foreground">Profession</TableHead>
              <TableHead className="font-bold text-muted-foreground">Statut</TableHead>
              <TableHead className="font-bold text-muted-foreground text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLocataires.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Aucun locataire trouvé.
                </TableCell>
              </TableRow>
            ) : (
              filteredLocataires.map((locataire) => (
                <TableRow key={locataire.id} className="hover:bg-muted/30 border-b border-border/30">
                  <TableCell className="font-bold text-foreground">
                    {locataire.nom_complet}
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-3 w-3 text-muted-foreground" />
                        <span className="text-muted-foreground">{locataire.email || "N/A"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-3 w-3 text-muted-foreground" />
                        <span className="text-muted-foreground">{locataire.numero}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    <div className="text-foreground font-medium">{locataire.carte_identite}</div>
                    <div className="text-muted-foreground text-xs">{locataire.numero_piece}</div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {locataire.profession || "N/A"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={locataire.statut === "prêt" ? "default" : "secondary"}>
                      {locataire.statut}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2 h-8 rounded-lg"
                        onClick={() => handleEdit(locataire)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2 h-8 rounded-lg text-destructive hover:text-destructive"
                        onClick={() => handleDelete(locataire)}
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
              <DialogTitle>Modifier le locataire</DialogTitle>
              <DialogDescription>
                Modifiez les informations du locataire
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="nom_complet">Nom complet</Label>
                <Input id="nom_complet" value={formData.nom_complet} onChange={handleInputChange} required className="rounded-xl" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-email">Email <span className="text-destructive">*</span></Label>
                <Input id="email" type="email" value={formData.email} onChange={handleInputChange} required className="rounded-xl" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="numero">Téléphone</Label>
                <Input id="numero" type="tel" value={formData.numero} onChange={handleInputChange} required className="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="carte_identite">Type de carte</Label>
                  <Select value={formData.carte_identite} onValueChange={(v) => handleSelectChange('carte_identite', v)}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="Choisir..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CNI">CNI</SelectItem>
                      <SelectItem value="Passeport">Passeport</SelectItem>
                      <SelectItem value="Permis">Permis de conduire</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="numero_piece">Numéro de pièce</Label>
                  <Input id="numero_piece" value={formData.numero_piece} onChange={handleInputChange} required className="rounded-xl" />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="profession">Profession</Label>
                <Input id="profession" value={formData.profession} onChange={handleInputChange} className="rounded-xl" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="photo">Photo (optionnel)</Label>
                <Input id="photo" type="file" accept="image/*" onChange={handleFileChange} className="rounded-xl" />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)} className="rounded-xl">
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer "{selectedLocataire?.nom_complet}" ? Cette action est irréversible.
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
