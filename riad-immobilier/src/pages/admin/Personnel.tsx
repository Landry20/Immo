import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { personnelApi } from "@/services/PersonnelService";
import type { User } from "@/services/PersonnelService";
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
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Plus, Shield, User as UserIcon, Eye, EyeOff } from "lucide-react";
import { MENU_ITEMS } from "@/constants/menu";
import { useToast } from "@/hooks/use-toast";

export default function PersonnelPage() {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [isPermsOpen, setIsPermsOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    // Add Form State
    const [newPersonnel, setNewPersonnel] = useState({ nom_complet: "", email: "", contact: "" });

    // Permissions State
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

    // Show Password State
    const [showPassword, setShowPassword] = useState(false);

    // Queries
    const { data: personnel, isLoading } = useQuery({
        queryKey: ["personnel"],
        queryFn: personnelApi.getAll,
    });

    // Mutations
    const createMutation = useMutation({
        mutationFn: personnelApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["personnel"] });
            setIsAddOpen(false);
            setNewPersonnel({ nom_complet: "", email: "", contact: "" });
            toast({ title: "Succès", description: "Personnel ajouté avec succès." });
        },
        onError: () => toast({ title: "Erreur", description: "Impossible d'ajouter le personnel.", variant: "destructive" }),
    });

    const updatePermsMutation = useMutation({
        mutationFn: ({ id, perms }: { id: number; perms: string[] }) =>
            personnelApi.updatePermissions(id, perms),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["personnel"] });
            setIsPermsOpen(false);
            toast({ title: "Succès", description: "Permissions mises à jour." });
        },
        onError: () => toast({ title: "Erreur", description: "Échec de la mise à jour.", variant: "destructive" }),
    });

    const handleCreate = () => {
        createMutation.mutate(newPersonnel);
    };

    const openPermissions = (user: User) => {
        setSelectedUser(user);
        // Initialize permissions from user or default to empty
        // Backend casts JSON to array, so user.permissions should be string[]
        setSelectedPermissions(user.permissions || []);
        setIsPermsOpen(true);
    };

    const openDetails = async (user: User) => {
        // Need fresh details including visible_password
        try {
            const detailedUser = await personnelApi.getDetails(user.id);
            setSelectedUser(detailedUser);
            setIsDetailsOpen(true);
            setShowPassword(false);
        } catch (e) {
            toast({ title: "Erreur", description: "Impossible de charger les détails.", variant: "destructive" });
        }
    };

    const togglePermission = (url: string) => {
        setSelectedPermissions(prev =>
            prev.includes(url)
                ? prev.filter(p => p !== url)
                : [...prev, url]
        );
    };

    const savePermissions = () => {
        if (selectedUser) {
            updatePermsMutation.mutate({ id: selectedUser.id, perms: selectedPermissions });
        }
    };

    return (
        <div className="p-8 space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-black text-foreground">Gestion du Personnel</h1>
                <Button onClick={() => setIsAddOpen(true)} className="gap-2">
                    <Plus className="h-4 w-4" /> Ajouter Personnel
                </Button>
            </div>

            <div className="bg-card rounded-xl border border-border shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nom Complet</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Permissions</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                                </TableCell>
                            </TableRow>
                        ) : personnel?.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-2">
                                        <UserIcon className="h-4 w-4 text-muted-foreground" />
                                        {user.nom_complet}
                                    </div>
                                </TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>{user.contact || "-"}</TableCell>
                                <TableCell>
                                    <Badge variant="outline">{user.permissions?.length || 0} accès</Badge>
                                </TableCell>
                                <TableCell className="text-right space-x-2">
                                    <Button variant="ghost" size="sm" onClick={() => openDetails(user)}>
                                        Détails
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => openPermissions(user)} className="gap-2">
                                        <Shield className="h-3 w-3" /> Accès
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* MODAL AJOUT */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Ajouter un employé</DialogTitle>
                        <DialogDescription>Crée un compte employé avec un mot de passe généré.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Nom Complet</Label>
                            <Input
                                value={newPersonnel.nom_complet}
                                onChange={e => setNewPersonnel({ ...newPersonnel, nom_complet: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Email</Label>
                            <Input
                                type="email"
                                value={newPersonnel.email}
                                onChange={e => setNewPersonnel({ ...newPersonnel, email: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Contact</Label>
                            <Input
                                value={newPersonnel.contact}
                                onChange={e => setNewPersonnel({ ...newPersonnel, contact: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddOpen(false)}>Annuler</Button>
                        <Button onClick={handleCreate} disabled={createMutation.isPending}>
                            {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                            Créer
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL DETAILS (PASSWORD) */}
            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Détails Personnel</DialogTitle>
                    </DialogHeader>
                    {selectedUser && (
                        <div className="space-y-4">
                            <div className="p-4 bg-muted rounded-lg space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Nom:</span>
                                    <span className="font-medium">{selectedUser.nom_complet}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Email:</span>
                                    <span className="font-medium">{selectedUser.email}</span>
                                </div>
                                <div className="flex justify-between items-center border-t border-border pt-3 mt-2">
                                    <span className="text-muted-foreground">Mot de passe:</span>
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono bg-background px-2 py-1 rounded border">
                                            {showPassword ? selectedUser.visible_password : "••••••••"}
                                        </span>
                                        <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => setShowPassword(!showPassword)}>
                                            {showPassword ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                                        </Button>
                                    </div>
                                </div>
                                <p className="text-xs text-yellow-600 mt-2">
                                    * Ce mot de passe est visible uniquement par les administrateurs.
                                </p>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* MODAL PERMISSIONS */}
            <Dialog open={isPermsOpen} onOpenChange={setIsPermsOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Gérer les Autorisations</DialogTitle>
                        <DialogDescription>
                            Cochez les menus auxquels {selectedUser?.nom_complet} peut accéder.
                        </DialogDescription>
                    </DialogHeader>
                    <ScrollArea className="h-[300px] border rounded-md p-4 bg-muted/30">
                        <div className="grid grid-cols-1 gap-4">
                            {MENU_ITEMS.filter(m => m.url !== '/dashboard' && m.url !== '/profil').map((item) => (
                                <div key={item.url} className="flex items-start space-x-3 p-2 hover:bg-muted rounded-lg transition-colors">
                                    <Checkbox
                                        id={item.url}
                                        checked={selectedPermissions.includes(item.url)}
                                        onCheckedChange={() => togglePermission(item.url)}
                                    />
                                    <div className="grid gap-1.5 leading-none">
                                        <label
                                            htmlFor={item.url}
                                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center gap-2"
                                        >
                                            <item.icon className="h-4 w-4 text-muted-foreground" />
                                            {item.title}
                                        </label>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsPermsOpen(false)}>Annuler</Button>
                        <Button onClick={savePermissions} disabled={updatePermsMutation.isPending}>
                            {updatePermsMutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                            Enregistrer les accès
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
