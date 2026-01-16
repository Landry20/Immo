import { TrendingUp, DollarSign, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { commissionsApi } from "@/services/CommissionService";
import type { Commission } from "@/services/CommissionService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function Commissions() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Récupérer les commissions
  const { data: commissions = [], isLoading } = useQuery({
    queryKey: ['commissions'],
    queryFn: () => commissionsApi.getAll(),
  });

  // Récupérer les statistiques
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['commissions-stats'],
    queryFn: () => commissionsApi.getStats(),
  });

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['commissions'] });
    queryClient.invalidateQueries({ queryKey: ['commissions-stats'] });
    toast({
      title: "Données actualisées",
    });
  };

  if (isLoading || statsLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const totalCommissions = stats?.total_commissions || 0;
  const totalPaiements = stats?.total_paiements || 0;
  const nombreCommissions = stats?.nombre_commissions || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Commissions</h1>
          <p className="text-muted-foreground mt-1">
            Suivez vos commissions et revenus
          </p>
        </div>
        <Button onClick={handleRefresh} variant="outline" className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Actualiser
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Commissions Totales
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {totalCommissions.toLocaleString()} FCFA
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {nombreCommissions} commission{nombreCommissions > 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Revenus Gérés
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {totalPaiements.toLocaleString()} FCFA
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Montant total des paiements
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Taux Moyen
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {totalPaiements > 0
                ? ((totalCommissions / totalPaiements) * 100).toFixed(1)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Taux de commission moyen
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID Paiement</TableHead>
              <TableHead>Locataire</TableHead>
              <TableHead>Montant Paiement</TableHead>
              <TableHead>Taux</TableHead>
              <TableHead>Commission</TableHead>
              <TableHead>Date Calcul</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {commissions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  Aucune commission trouvée
                </TableCell>
              </TableRow>
            ) : (
              commissions.map((commission) => (
                <TableRow key={commission.id}>
                  <TableCell className="font-medium">
                    PAY-{commission.prestation_id.toString().padStart(4, '0')}
                  </TableCell>
                  <TableCell>
                    {commission.prestation?.lokataire?.nom_complet || '-'}
                  </TableCell>
                  <TableCell>
                    {commission.montant_paiement.toLocaleString()} FCFA
                  </TableCell>
                  <TableCell>{commission.taux_commission}%</TableCell>
                  <TableCell className="font-semibold text-primary">
                    {commission.montant_commission.toLocaleString()} FCFA
                  </TableCell>
                  <TableCell>
                    {format(new Date(commission.date_calcul), "PP", { locale: fr })}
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
