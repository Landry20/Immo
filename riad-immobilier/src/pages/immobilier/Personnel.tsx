import { useState, useEffect } from "react";
import { Search, UserPlus, Mail, Phone, MapPin, Image as ImageIcon, Edit, Power, Loader2, KeyRound, Shield, RefreshCw, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { personnelApi } from "@/services/PersonnelService";
import type { User } from "@/services/PersonnelService";
import { geographyApi } from "@/services/GeographyService";
import type { Ville, Commune } from "@/services/GeographyService";
import { toast } from "sonner";
import { PermissionsDialog } from "@/components/modals/PermissionsDialog";

export default function Personnel() {
  const [personnels, setPersonnels] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [permissionsDialogOpen, setPermissionsDialogOpen] = useState(false);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [visiblePassword, setVisiblePassword] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [newPersonnel, setNewPersonnel] = useState({
    nom_complet: "",
    email: "",
    contact: "",
    role: "employe" as "admin" | "employe",
  });

  useEffect(() => {
    fetchPersonnel();
  }, []);

  const fetchPersonnel = async () => {
    setLoading(true);
    try {
      const data = await personnelApi.getAll();
      setPersonnels(data);
    } catch (error) {
      console.error(error);
      toast.error("Impossible de charger la liste du personnel");
    } finally {
      setLoading(false);
    }
  };

  const handleAddPersonnel = async () => {
    if (!newPersonnel.nom_complet || !newPersonnel.email) {
      toast.error("Veuillez remplir les champs obligatoires");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await personnelApi.create(newPersonnel);
      if (response.data) {
        // Add locally or refresh
        toast.success(`Personnel créé. Mot de passe système: ${response.data.visible_password}`);
        fetchPersonnel();
        setAddDialogOpen(false);
        setNewPersonnel({ nom_complet: "", email: "", contact: "", role: "employe" });
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la création du personnel");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleShowPassword = async (user: User) => {
    try {
      // We need to fetch details to get the password (since index doesn't return it usually)
      // OR we rely on `personnelApi.getDetails` which calls `show` endpoint.
      const details = await personnelApi.getDetails(user.id);
      if (details.visible_password) {
        setVisiblePassword(details.visible_password);
      } else {
        toast.warning("Aucun mot de passe visible enregistré pour cet utilisateur.");
      }
    } catch (error) {
      toast.error("Impossible de récupérer le mot de passe");
    }
  };


  const toggleStatus = async (user: User) => {
    // Implement toggle logic if API supports it
    toast.info("Fonctionnalité en cours de développement");
  };

  const handleResetPassword = async (user: User) => {
    if (!confirm(`Êtes-vous sûr de vouloir réinitialiser le mot de passe de ${user.nom_complet} ? Un nouvel accès lui sera envoyé par email.`)) {
      return;
    }

    try {
      await personnelApi.resetPassword(user.id);
      toast.success("Mot de passe réinitialisé et envoyé par email.");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erreur lors de la réinitialisation.");
    }
  };

  const filteredPersonnels = personnels.filter(personnel => {
    return personnel.nom_complet.toLowerCase().includes(searchTerm.toLowerCase()) ||
      personnel.email.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const openPermissions = (user: User) => {
    setSelectedUser(user);
    setPermissionsDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Gestion du Personnel</h1>
            <p className="text-muted-foreground">Gérez votre équipe, leurs accès et permissions</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={fetchPersonnel} title="Actualiser la liste">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Ajouter Personnel
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Ajouter un nouveau membre</DialogTitle>
                  <DialogDescription>
                    Remplissez les informations ci-dessous pour ajouter un membre au personnel.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Nom complet *</Label>
                    <Input
                      placeholder="Jean Dupont"
                      value={newPersonnel.nom_complet}
                      onChange={(e) => setNewPersonnel({ ...newPersonnel, nom_complet: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Email *</Label>
                    <Input
                      type="email"
                      placeholder="jean.dupont@immogest.com"
                      value={newPersonnel.email}
                      onChange={(e) => setNewPersonnel({ ...newPersonnel, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Contact</Label>
                    <Input
                      placeholder="+243..."
                      value={newPersonnel.contact}
                      onChange={(e) => setNewPersonnel({ ...newPersonnel, contact: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Rôle *</Label>
                    <Select
                      value={newPersonnel.role}
                      onValueChange={(value: "admin" | "employe") => setNewPersonnel({ ...newPersonnel, role: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un rôle" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="employe">Employé</SelectItem>
                        <SelectItem value="admin">Administrateur</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button onClick={handleAddPersonnel} className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Créer le compte"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="bg-card rounded-lg border border-border p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Rechercher par nom ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">Chargement...</TableCell>
                </TableRow>
              ) : filteredPersonnels.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">Aucun personnel trouvé</TableCell>
                </TableRow>
              ) : (
                filteredPersonnels.map((personnel) => (
                  <TableRow key={personnel.id}>
                    <TableCell className="font-medium">{personnel.nom_complet}</TableCell>
                    <TableCell>{personnel.email}</TableCell>
                    <TableCell>{personnel.contact || "-"}</TableCell>
                    <TableCell>
                      <Badge variant={personnel.statut === "actif" || personnel.statut === true ? "default" : "secondary"}>
                        {personnel.statut ? "Actif" : "Inactif"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {/* View Details (Eye) */}
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Voir les détails"
                          onClick={() => {
                            // Simple simplified details for now using the same edit dialog or a simple alert/toast? 
                            // User asked for a "Pop-up de voix détails".
                            // Let's use the Edit dialog in read-only mode or just reuse the edit dialog for simplicity as "Details/Edit" are often same.
                            // Actually user said "Un pop-up modifier le personnel" AND "Un pop-up de voix détails".
                            // Let's make a separate simple details alert/dialog for now or better, set ReadOnly mode.
                            // For MVP speed, let's open the Edit dialog but maybe title it "Détails" if we want?
                            // Actually, standard pattern: 'Eye' -> View (readonly), 'Pencil' -> Edit.
                            // I'll add a simple specific Dialog for Details later if needed, but for now let's implement the Edit button fully first.
                            setSelectedUser(personnel);
                            // We'll add a 'detailsDialogOpen' state later if needed, or just show in a readonly dialog.
                            // Let's unimplemented current Eye for a second and just do Edit and Password.
                            // Wait, user explicitly asked for "Un pop-up de voix détails".
                            // I will add a simple Details Dialog.
                            // For now, let's just make the Eye button log or show a toast until I add the state.
                            // actually let's use the local state `selectedUser` and a new boolean `detailsDialogOpen`.
                            setSelectedUser(personnel);
                            setDetailsDialogOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4 text-gray-500" />
                          {/* Using ImageIcon as placeholder for Eye if Eye not imported, checking imports... Image as ImageIcon. Let's use Eye icon. Need to import Eye. */}
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          title="Modifier"
                          onClick={() => {
                            setSelectedUser(personnel);
                            setEditDialogOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4 text-blue-500" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          title="Voir mot de passe"
                          onClick={() => handleShowPassword(personnel)}
                        >
                          <KeyRound className="h-4 w-4 text-amber-500" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Gérer permissions"
                          onClick={() => openPermissions(personnel)}
                        >
                          <Shield className="h-4 w-4 text-purple-500" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Réinitialiser mot de passe"
                          onClick={() => handleResetPassword(personnel)}
                        >
                          <RefreshCw className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <PermissionsDialog
        open={permissionsDialogOpen}
        onOpenChange={setPermissionsDialogOpen}
        user={selectedUser}
        onSuccess={fetchPersonnel}
      />

      {/* Password Dialog */}
      <Dialog open={!!visiblePassword} onOpenChange={(open) => !open && setVisiblePassword(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mot de passe détecté</DialogTitle>
            <DialogDescription>
              Voici le mot de passe généré pour cet utilisateur. <br />
              Notez-le soigneusement, il ne sera plus visible ultérieurement pour des raisons de sécurité.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center p-6 bg-muted rounded-lg border">
            <p className="text-4xl font-mono font-bold tracking-wider select-all text-primary">
              {visiblePassword}
            </p>
            <p className="text-xs text-muted-foreground mt-4">
              Cliquer sur le texte pour le copier (sélection standard)
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Personnel Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le personnel</DialogTitle>
            <DialogDescription>Modifiez les informations du personnel.</DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div>
                <Label>Nom complet *</Label>
                <Input
                  value={selectedUser.nom_complet}
                  onChange={(e) => setSelectedUser({ ...selectedUser, nom_complet: e.target.value })}
                />
              </div>
              <div>
                <Label>Email *</Label>
                <Input
                  value={selectedUser.email}
                  onChange={(e) => setSelectedUser({ ...selectedUser, email: e.target.value })}
                />
              </div>
              <div>
                <Label>Contact</Label>
                <Input
                  value={selectedUser.contact || ''}
                  onChange={(e) => setSelectedUser({ ...selectedUser, contact: e.target.value })}
                />
              </div>
              <div>
                <Label>Rôle *</Label>
                <Select
                  value={selectedUser.role}
                  onValueChange={(value: "admin" | "employe") => setSelectedUser({ ...selectedUser, role: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employe">Employé</SelectItem>
                    <SelectItem value="admin">Administrateur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={async () => {
                if (!selectedUser) return;
                setIsSubmitting(true);
                try {
                  await personnelApi.update(selectedUser.id, {
                    nom_complet: selectedUser.nom_complet,
                    email: selectedUser.email,
                    contact: selectedUser.contact,
                    role: selectedUser.role
                  });
                  toast.success("Personnel modifié avec succès");
                  setEditDialogOpen(false);
                  fetchPersonnel();
                } catch (e) {
                  console.error(e);
                  toast.error("Erreur lors de la modification");
                } finally {
                  setIsSubmitting(false);
                }
              }} className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : "Enregistrer les modifications"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Details Personnel Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Détails du personnel</DialogTitle>
            <DialogDescription>Informations détaillées.</DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div>
                <Label className="font-semibold">Nom complet</Label>
                <p className="p-2 bg-muted rounded">{selectedUser.nom_complet}</p>
              </div>
              <div>
                <Label className="font-semibold">Email</Label>
                <p className="p-2 bg-muted rounded">{selectedUser.email}</p>
              </div>
              <div>
                <Label className="font-semibold">Contact</Label>
                <p className="p-2 bg-muted rounded">{selectedUser.contact || '-'}</p>
              </div>
              <div>
                <Label className="font-semibold">Rôle</Label>
                <p className="p-2 bg-muted rounded capitalize">{selectedUser.role}</p>
              </div>
              <div>
                <Label className="font-semibold">Statut</Label>
                <Badge variant={selectedUser.statut ? 'default' : 'secondary'} className="ml-2">
                  {selectedUser.statut ? 'Actif' : 'Inactif'}
                </Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
