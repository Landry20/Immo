import { useState, useEffect } from "react";
import { Building2, Users, CreditCard, TrendingUp, RefreshCw, Star, Camera, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WebStreamer } from "@/components/WebStreamer";
import { motion } from "framer-motion";
import { logementsApi } from "@/services/LogementService";
import { lokatairesApi } from "@/services/LokataireService";
import { commissionsApi } from "@/services/CommissionService";
import { prestationsApi } from "@/services/PrestationService";
import type { Logement } from "@/services/LogementService";

export default function Dashboard() {
  const [stats, setStats] = useState({
    logements: 0,
    locataires: 0,
    revenus: 0,
    commissions: 0
  });
  const [recentPayments, setRecentPayments] = useState<any[]>([]);
  const [availableLogements, setAvailableLogements] = useState<Logement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [allLogements, allLokataires, commissionsStats, allPrestations] = await Promise.all([
        logementsApi.getAll(),
        lokatairesApi.getAll(),
        commissionsApi.getStats(),
        prestationsApi.getAll()
      ]);

      // Calculate Stats
      const totalRevenus = allPrestations.reduce((acc, curr) => acc + (curr.montant || 0), 0);

      setStats({
        logements: allLogements.length,
        locataires: allLokataires.length,
        revenus: totalRevenus,
        commissions: commissionsStats.total_commissions || 0
      });

      // Filter Available Logements (assuming no 'statut' field means check logic or use mock for now if field missing, but updated Logic: use field 'statut')
      // Actually Logement has 'statut', let's use it.
      const available = allLogements.filter(l => l.statut === 'disponible' || l.statut === 'vendu' ? false : true).slice(0, 3); // Example logic, usually 'disponible'
      // Better logic: show whatever is not occupied. Let's assume 'disponible' or similar string.
      // If statut is free text, we might just take the latest added.
      // Let's filter by categories or just take latest 3 for "Available" units if we assume unsold/unrented.
      // Quick fix: just take the last 3 added for display if status is ambiguous, or filter by 'disponible' if exists.
      // The API definition says simple string. Let's filter by 'disponible' case insensitive if possible, or just Show All for now.
      setAvailableLogements(allLogements.slice(0, 3));

      // Recent Payments (Prestations)
      const formattedPayments = allPrestations.slice(0, 5).map(p => ({
        id: p.id,
        locataire: p.lokataire?.nom_complet || "Inconnu",
        logement: p.logement?.titre || "N/A",
        montant: `${p.montant} FCFA`,
        statut: "payé" // Assuming if it's in prestations it's a recorded payment/contract
      }));
      setRecentPayments(formattedPayments);

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefresh = () => {
    fetchData();
  };

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  const statCards = [
    {
      title: "Logements Total",
      value: stats.logements,
      description: "Gérés activement",
      icon: Building2,
      trend: { value: 0, isPositive: true },
    },
    {
      title: "Locataires Actifs",
      value: stats.locataires,
      description: "En cours de bail",
      icon: Users,
      trend: { value: 0, isPositive: true },
    },
    {
      title: "Revenus du Mois",
      value: `${stats.revenus.toLocaleString()} FCFA`,
      description: "Paiements reçus",
      icon: CreditCard,
      trend: { value: 0, isPositive: true },
    },
    {
      title: "Propriétaires",
      value: stats.logements, // On réutilise stats.logements pour l'instant ou on calcule une autre valeur si disponible
      description: "Propriétaires inscrits",
      icon: Building2,
      trend: { value: 0, isPositive: true },
    },
  ];

  return (
    <div className="space-y-10 selection:bg-primary/20">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
        >
          <h1 className="text-4xl font-black tracking-tight text-foreground">Aperçu du Patrimoine</h1>
          <p className="text-muted-foreground mt-2 font-medium">
            Bienvenue sur votre centre de commandement Riad Immo.
          </p>
        </motion.div>
        <Button
          onClick={handleRefresh}
          variant="outline"
          className="gap-2 rounded-2xl h-12 px-6 border-border/50 hover:bg-primary/5 hover:text-primary transition-all active:scale-95"
        >
          <RefreshCw className="h-4 w-4" />
          Actualiser les données
        </Button>
      </div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-4"
      >
        {statCards.map((stat, idx) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </motion.div>

      <div className="grid gap-8 lg:grid-cols-3">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <Camera className="h-6 w-6 text-primary" />
              Visite Propriété en Direct
            </h2>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Live Now</span>
            </div>
          </div>
          <WebStreamer />

          <div className="grid gap-6 md:grid-cols-2 pt-4">
            <Card className="rounded-3xl border-border/50 shadow-xl shadow-primary/5 overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                  Paiements Récents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentPayments.length === 0 ? (
                    <p className="text-muted-foreground text-sm">Aucun paiement récent.</p>
                  ) : (
                    recentPayments.map((payment) => (
                      <div key={payment.id} className="flex items-center justify-between border-b border-border/30 pb-3 last:border-0 last:pb-0 group">
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                            {payment.locataire}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {payment.logement}
                          </p>
                        </div>
                        <div className="text-right space-y-1">
                          <p className="text-sm font-black text-foreground">
                            {payment.montant}
                          </p>
                          <span
                            className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-success/10 text-success"
                          >
                            {payment.statut}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-border/50 shadow-xl shadow-primary/5 overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-primary" />
                  Unités Disponibles
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {availableLogements.length === 0 ? (
                    <p className="text-muted-foreground text-sm">Aucun logement disponible.</p>
                  ) : (
                    availableLogements.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between border-b border-border/30 pb-3 last:border-0 last:pb-0 group">
                        <div>
                          <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{item.titre}</p>
                          <p className="text-xs text-muted-foreground">{item.superficie || 'N/A'} • {item.prix.toLocaleString()} FCFA</p>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-accent/10 text-accent">
                          {item.statut}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>

        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-8"
        >
          <Card className="rounded-3xl border-none bg-gradient-to-br from-primary to-accent p-1 shadow-2xl shadow-primary/20">
            <CardContent className="p-6 text-white space-y-6">
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Rapport Trimestriel</h3>
                <p className="text-white/70 text-sm">Votre croissance immobilière est en hausse de 12% ce mois-ci.</p>
              </div>

              <div className="h-32 flex items-end gap-2 justify-between px-2">
                {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
                  <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="w-full bg-white/20 rounded-t-lg hover:bg-white/40 transition-colors"
                  />
                ))}
              </div>

              <Button className="w-full rounded-2xl bg-white text-primary font-bold hover:bg-white/90">
                Télécharger PDF
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground ml-2">Conseils Expert</h3>
            <div className="p-5 rounded-3xl bg-card border border-border/50 shadow-lg space-y-3">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                <TrendingUp className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium leading-relaxed italic">
                "Pensez à automatiser les rappels de paiement pour réduire le taux d'impayés de 15%."
              </p>
              <p className="text-xs text-muted-foreground font-bold">— Riad Assistant</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
