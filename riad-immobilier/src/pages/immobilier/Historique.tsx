import { useState } from "react";
import { Search, Filter, Download, Trash2, XCircle, AlertCircle, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { historiqueApi } from "@/services/HistoriqueService";
import type { HistoriqueItem } from "@/services/HistoriqueService";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function Historique() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedAction, setSelectedAction] = useState<string>("all");

  // Récupérer l'historique
  const { data: historique = [], isLoading } = useQuery({
    queryKey: ['historique', selectedType, selectedAction],
    queryFn: () => historiqueApi.getAll({
      type: selectedType !== 'all' ? selectedType : undefined,
      action: selectedAction !== 'all' ? selectedAction : undefined,
    }),
  });

  const filteredHistorique = historique.filter((item) => {
    const matchSearch =
      item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.details?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.user?.nom_complet.toLowerCase().includes(searchTerm.toLowerCase());
    return matchSearch;
  });

  const getActionIcon = (action: string) => {
    switch (action) {
      case "supprime": return <Trash2 className="h-4 w-4" />;
      case "rejete": return <XCircle className="h-4 w-4" />;
      case "non_paye": return <AlertCircle className="h-4 w-4" />;
      default: return null;
    }
  };

  const getActionBadge = (action: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      'cree': 'default',
      'modifie': 'secondary',
      'supprime': 'destructive',
      'rejete': 'destructive',
      'non_paye': 'destructive',
      'paye': 'default',
      'active': 'default',
      'desactive': 'outline',
    };
    const labels: Record<string, string> = {
      'cree': 'Créé',
      'modifie': 'Modifié',
      'supprime': 'Supprimé',
      'rejete': 'Rejeté',
      'non_paye': 'Non payé',
      'paye': 'Payé',
      'active': 'Activé',
      'desactive': 'Désactivé',
    };
    return (
      <Badge variant={variants[action] || 'outline'}>
        {getActionIcon(action)}
        <span className="ml-1">{labels[action] || action}</span>
      </Badge>
    );
  };

  const getTypeBadge = (type: string) => {
    const labels: Record<string, string> = {
      'paiement': 'Paiement',
      'devis': 'Devis',
      'logement': 'Logement',
      'locataire': 'Locataire',
      'proprietaire': 'Propriétaire',
      'prestation': 'Prestation',
      'commission': 'Commission',
    };
    return <Badge variant="outline">{labels[type] || type}</Badge>;
  };

  if (isLoading) {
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
          <h1 className="text-3xl font-bold text-foreground">Historique</h1>
          <p className="text-muted-foreground mt-1">
            Consultez l'historique de toutes les actions
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger>
            <SelectValue placeholder="Tous les types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les types</SelectItem>
            <SelectItem value="paiement">Paiement</SelectItem>
            <SelectItem value="devis">Devis</SelectItem>
            <SelectItem value="logement">Logement</SelectItem>
            <SelectItem value="locataire">Locataire</SelectItem>
            <SelectItem value="proprietaire">Propriétaire</SelectItem>
            <SelectItem value="prestation">Prestation</SelectItem>
            <SelectItem value="commission">Commission</SelectItem>
          </SelectContent>
        </Select>
        <Select value={selectedAction} onValueChange={setSelectedAction}>
          <SelectTrigger>
            <SelectValue placeholder="Toutes les actions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les actions</SelectItem>
            <SelectItem value="cree">Créé</SelectItem>
            <SelectItem value="modifie">Modifié</SelectItem>
            <SelectItem value="supprime">Supprimé</SelectItem>
            <SelectItem value="rejete">Rejeté</SelectItem>
            <SelectItem value="non_paye">Non payé</SelectItem>
            <SelectItem value="paye">Payé</SelectItem>
            <SelectItem value="active">Activé</SelectItem>
            <SelectItem value="desactive">Désactivé</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Montant</TableHead>
              <TableHead>Utilisateur</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Détails</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredHistorique.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  Aucun historique trouvé
                </TableCell>
              </TableRow>
            ) : (
              filteredHistorique.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{getTypeBadge(item.type)}</TableCell>
                  <TableCell>{getActionBadge(item.action)}</TableCell>
                  <TableCell className="font-medium">{item.description}</TableCell>
                  <TableCell>
                    {item.montant ? `${item.montant.toLocaleString()} FCFA` : '-'}
                  </TableCell>
                  <TableCell>{item.user?.nom_complet || 'Système'}</TableCell>
                  <TableCell>
                    {format(new Date(item.created_at), "PPp", { locale: fr })}
                  </TableCell>
                  <TableCell>
                    <div className="max-w-xs truncate text-sm text-muted-foreground">
                      {item.details || '-'}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
