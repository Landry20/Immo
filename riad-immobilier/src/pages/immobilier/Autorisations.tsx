import { useState, useEffect } from "react";
import { Search, Shield, Check, X, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { personnelApi as usersApi } from "@/services/PersonnelService";
import { menusApi } from "@/services/MenuService";
import { autorisationsApi } from "@/services/MenuService";
import type { User } from "@/services/PersonnelService";
import type { Menu, Autorisation } from "@/services/MenuService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function Autorisations() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Récupérer les utilisateurs (employés seulement)
  const { data: users = [], isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersApi.getAll(),
  });

  const employees = users.filter(u => u.role === 'employe');

  // Récupérer les menus
  const { data: menus = [], isLoading: menusLoading } = useQuery({
    queryKey: ['menus'],
    queryFn: () => menusApi.getAll(),
  });

  // Récupérer les autorisations de l'utilisateur sélectionné
  const { data: autorisations = [], isLoading: authLoading } = useQuery({
    queryKey: ['autorisations', selectedUserId],
    queryFn: () => selectedUserId ? autorisationsApi.getByUserId(selectedUserId) : Promise.resolve([]),
    enabled: !!selectedUserId,
  });

  // Créer un map des autorisations par menu_id
  const autorisationsMap = new Map(
    autorisations.map(auth => [auth.menu_id, auth])
  );

  // Mutation pour sauvegarder les autorisations
  const saveMutation = useMutation({
    mutationFn: (data: { autorisations: Array<{ menu_id: number; acces_menu: boolean; peut_ajouter: boolean; peut_modifier: boolean; peut_supprimer: boolean }> }) =>
      autorisationsApi.createOrUpdate(selectedUserId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['autorisations', selectedUserId] });
      toast({
        title: "Autorisations mises à jour",
        description: "Les autorisations ont été sauvegardées avec succès.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible de sauvegarder les autorisations",
        variant: "destructive",
      });
    },
  });

  const filteredEmployees = employees.filter(u => {
    const matchSearch = u.nom_complet.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchSearch;
  });

  const togglePermission = (menuId: number, permissionType: 'acces_menu' | 'peut_ajouter' | 'peut_modifier' | 'peut_supprimer') => {
    if (!selectedUserId) return;

    const auth = autorisationsMap.get(menuId);
    const newValue = auth ? !auth[permissionType] : true;

    const updatedAutorisations = menus.map(menu => {
      const existing = autorisationsMap.get(menu.id);
      return {
        menu_id: menu.id,
        acces_menu: existing?.acces_menu ?? (permissionType === 'acces_menu' ? newValue : false),
        peut_ajouter: existing?.peut_ajouter ?? (permissionType === 'peut_ajouter' ? newValue : false),
        peut_modifier: existing?.peut_modifier ?? (permissionType === 'peut_modifier' ? newValue : false),
        peut_supprimer: existing?.peut_supprimer ?? (permissionType === 'peut_supprimer' ? newValue : false),
      };
    });

    // Mettre à jour localement
    const updatedAuth = autorisationsMap.get(menuId);
    if (updatedAuth) {
      updatedAuth[permissionType] = newValue;
    } else {
      autorisationsMap.set(menuId, {
        id: 0,
        user_id: selectedUserId,
        menu_id: menuId,
        acces_menu: permissionType === 'acces_menu' ? newValue : false,
        peut_ajouter: permissionType === 'peut_ajouter' ? newValue : false,
        peut_modifier: permissionType === 'peut_modifier' ? newValue : false,
        peut_supprimer: permissionType === 'peut_supprimer' ? newValue : false,
        menu: menus.find(m => m.id === menuId),
      } as Autorisation);
    }

    // Sauvegarder
    saveMutation.mutate({ autorisations: updatedAutorisations });
  };

  const getPermission = (menuId: number, permissionType: 'acces_menu' | 'peut_ajouter' | 'peut_modifier' | 'peut_supprimer'): boolean => {
    const auth = autorisationsMap.get(menuId);
    return auth ? auth[permissionType] : false;
  };

  if (usersLoading || menusLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Autorisations</h1>
          <p className="text-muted-foreground">Gérez les permissions d'accès du personnel</p>
        </div>
        <Badge className="bg-primary text-primary-foreground">
          <Shield className="mr-2 h-4 w-4" />
          Admin uniquement
        </Badge>
      </div>

      <div className="bg-card rounded-lg border border-border p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Rechercher un membre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select
            value={selectedUserId?.toString() || "all"}
            onValueChange={(value) => setSelectedUserId(value === "all" ? null : parseInt(value))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sélectionner un membre" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Sélectionner un employé</SelectItem>
              {filteredEmployees.map(user => (
                <SelectItem key={user.id} value={user.id.toString()}>
                  {user.nom_complet} ({user.email})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedUserId && (
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <div className="bg-muted p-4 border-b border-border">
            <h3 className="font-semibold text-foreground">
              {employees.find(u => u.id === selectedUserId)?.nom_complet}
            </h3>
            <p className="text-sm text-muted-foreground">
              {employees.find(u => u.id === selectedUserId)?.email}
            </p>
          </div>
          {authLoading ? (
            <div className="p-8 text-center">
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">Menu</TableHead>
                    <TableHead className="text-center">Consulter</TableHead>
                    <TableHead className="text-center">Ajouter</TableHead>
                    <TableHead className="text-center">Modifier</TableHead>
                    <TableHead className="text-center">Supprimer</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {menus.map((menu) => (
                    <TableRow key={menu.id}>
                      <TableCell className="font-medium">{menu.nom}</TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center">
                          <Checkbox
                            checked={getPermission(menu.id, 'acces_menu')}
                            onCheckedChange={() => togglePermission(menu.id, 'acces_menu')}
                            disabled={saveMutation.isPending}
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center">
                          <Checkbox
                            checked={getPermission(menu.id, 'peut_ajouter')}
                            onCheckedChange={() => togglePermission(menu.id, 'peut_ajouter')}
                            disabled={saveMutation.isPending}
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center">
                          <Checkbox
                            checked={getPermission(menu.id, 'peut_modifier')}
                            onCheckedChange={() => togglePermission(menu.id, 'peut_modifier')}
                            disabled={saveMutation.isPending}
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center">
                          <Checkbox
                            checked={getPermission(menu.id, 'peut_supprimer')}
                            onCheckedChange={() => togglePermission(menu.id, 'peut_supprimer')}
                            disabled={saveMutation.isPending}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      )}

      {!selectedUserId && (
        <div className="bg-card rounded-lg border border-border p-8 text-center">
          <p className="text-muted-foreground">Sélectionnez un employé pour gérer ses autorisations</p>
        </div>
      )}
    </div>
  );
}
