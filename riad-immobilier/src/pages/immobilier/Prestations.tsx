import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MainLayout } from "@/components/MainLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Search, Loader2, User, Home, RefreshCw, Check, ChevronsUpDown } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { prestationsApi } from "@/services/PrestationService";
import { proprietairesApi } from "@/services/ProprietaireService";
import { logementsApi } from "@/services/LogementService";
import { lokatairesApi } from "@/services/LokataireService";
import { locationsApi } from "@/services/LocationService";
import type { Prestation } from "@/services/PrestationService";
import type { Proprietaire } from "@/services/ProprietaireService";
import type { Logement } from "@/services/LogementService";
import type { Lokataire } from "@/services/LokataireService";
import type { Location } from "@/services/LocationService";
import { format, isAfter, subMonths, startOfMonth, endOfMonth, differenceInDays, differenceInMonths, addMonths, setDate } from "date-fns";
import { fr } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { History, FileDown, Calendar, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

/**
 * Page de gestion des prestations de services.
 * Permet de lister, filtrer, ajouter, modifier et supprimer des prestations.
 */
const Prestations = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  // États pour stocker les listes de données issues de l'API
  const [prestations, setPrestations] = useState<Prestation[]>([]);
  const [proprietaires, setProprietaires] = useState<Proprietaire[]>([]);
  const [logements, setLogements] = useState<Logement[]>([]);
  const [locataires, setLocataires] = useState<Lokataire[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);

  // États de contrôle de l'interface
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterVille, setFilterVille] = useState<string>("");
  const [filterCommune, setFilterCommune] = useState<string>("all");
  const [openVilleCombo, setOpenVilleCombo] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isPayDialogOpen, setIsPayDialogOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<Date | null>(null);

  // États pour le paiement
  const [commissionRate, setCommissionRate] = useState<number>(10); // 10% par défaut
  const [taxAmount, setTaxAmount] = useState<number>(0);

  // État du formulaire pour l'ajout/modification
  const [formData, setFormData] = useState<{
    proprietaireId: string;
    logementId: string;
    lokataireId: string;
    libellePrestation: string;
    prestataire: string;
    dateDebut: string;
    montant: string;
    statut: "actif" | "en_attente";
  }>({
    proprietaireId: "",
    logementId: "",
    lokataireId: "",
    libellePrestation: "",
    prestataire: "",
    dateDebut: "",
    montant: "",
    statut: "en_attente"
  });

  useEffect(() => {
    fetchData();
  }, []);

  /**
   * Récupère toutes les données nécessaires au fonctionnement de la page.
   */
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [pRes, propRes, logRes, locRes, locationsRes] = await Promise.all([
        prestationsApi.getAll(),
        proprietairesApi.getAll(),
        logementsApi.getAll(),
        lokatairesApi.getAll(),
        locationsApi.getAll()
      ]);
      setPrestations(pRes);
      setProprietaires(propRes);
      setLogements(logRes);
      setLocataires(locRes);
      setLocations(locationsRes);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les données",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Listes uniques pour les filtres de localisation
  const villes = Array.from(new Set(logements.map(l => l.ville)));
  const communes = Array.from(new Set(logements.map(l => l.commune).filter(Boolean))) as string[];

  /**
   * Filtre les prestations en fonction de la recherche textuelle et des sélecteurs de ville/commune.
   */
  const filteredPrestations = prestations.filter(p => {
    const locataireNom = p.lokataire?.nom_complet || "";
    const logementTitre = p.logement?.titre || "";
    const serviceName = p.libelle_prestation || "";
    const providerName = p.prestataire || "";

    const matchesSearch =
      locataireNom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      logementTitre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      providerName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesVille = !filterVille || p.logement?.ville === filterVille;
    const matchesCommune = filterCommune === "all" || p.logement?.commune === filterCommune;

    return matchesSearch && matchesVille && matchesCommune;
  });

  const resetForm = () => {
    setFormData({
      proprietaireId: "",
      logementId: "",
      lokataireId: "",
      libellePrestation: "",
      prestataire: "",
      dateDebut: "",
      montant: "",
      statut: "en_attente"
    });
  };

  const handleRegisterPayment = async () => {
    if (!selectedLocation || !selectedMonth) return;

    setIsLoading(true);
    try {
      const commissionAmount = (selectedLocation.montant_loyer * commissionRate) / 100;

      const response = await prestationsApi.create({
        proprietaire_id: selectedLocation.logement?.proprietaire_id || 0,
        logement_id: selectedLocation.logement_id,
        lokataire_id: selectedLocation.locataire_id,
        libelle_prestation: `Loyer Mensuel - ${format(selectedMonth, 'MMMM yyyy', { locale: fr })}`,
        prestataire: "Agence Riad",
        date_entree: format(new Date(), 'yyyy-MM-dd'),
        montant: selectedLocation.montant_loyer,
        commission_percentage: commissionRate,
        commission_amount: commissionAmount,
        tax_amount: taxAmount,
        statut: 'actif'
      });

      toast({
        title: "Paiement enregistré",
        description: `Le loyer de ${format(selectedMonth, 'MMMM yyyy', { locale: fr })} a été validé.`
      });

      // Téléchargement du reçu si succès
      if (response && response.data && response.data.id) {
        try {
          prestationsApi.downloadReceipt(response.data.id);
        } catch (e) {
          console.error("Erreur téléchargement reçu", e);
          toast({ title: "Info", description: "Le paiement est validé mais le reçu n'a pas pu être téléchargé automatiquement.", variant: "default" });
        }
      }

      setIsPayDialogOpen(false);
      fetchData();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'enregistrer le paiement",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const exportPayoutsPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("Rapport des Payouts - Agence Riad", 20, 20);
    doc.setFontSize(12);
    doc.text(`Généré le: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 20, 30);

    let y = 50;
    villes.forEach(ville => {
      const villeLocs = locations.filter(l => l.logement?.ville === ville && l.statut === 'actif');
      doc.setFont("helvetica", "bold");
      doc.text(`VILLE : ${ville}`, 20, y);
      y += 10;
      doc.setFont("helvetica", "normal");

      villeLocs.forEach(loc => {
        const status = getLocationStatus(loc);
        const line = `${loc.locataire?.nom_complet} | ${loc.logement?.titre} | ${loc.montant_loyer} F | Statut: ${status.isLate ? 'En retard (' + status.delayMonths + ' mois)' : 'À jour'}`;
        doc.text(line, 25, y);
        y += 7;
        if (y > 280) { doc.addPage(); y = 20; }
      });
      y += 5;
    });

    doc.save(`Rapport_Payouts_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  };

  // Helper pour calculer les impayés et retards
  const getLocationStatus = (location: Location) => {
    const today = new Date();
    const startDate = new Date(location.date_debut);
    const monthsDiff = differenceInMonths(today, startDate);

    // Le loyer est payé APRÈS utilisation, le 5 du mois suivant.
    // Donc si on est en Janvier, on paye Décembre le 5 Janvier.
    // Liste des mois qui devraient être payés
    const unpaidMonths: Date[] = [];
    for (let i = 0; i <= monthsDiff; i++) {
      const usageMonth = addMonths(startDate, i);
      const paymentDeadline = setDate(addMonths(usageMonth, 1), 5);

      // On vérifie si ce mois a déjà été payé via les prestations de type "Loyer"
      // GESTION DES MOIS D'AVANCE
      // Si "usageMonth" tombe dans la période couverte par les mois d'avance (ex: 2 premiers mois), on considère payé.
      // Note: usageMonth est calculé depuis date_debut + i.
      // i=0 (1er mois), i=1 (2eme mois).
      // Si i < mois_avance, c'est couvert.
      const moisAvance = location.logement?.mois_avance || 0;
      const isCoveredByAdvance = i < moisAvance;

      const isPaid = isCoveredByAdvance || prestations.some(p =>
        p.logement_id === location.logement_id &&
        p.lokataire_id === location.locataire_id &&
        p.libelle_prestation?.includes(format(usageMonth, 'MMMM yyyy', { locale: fr }))
      );

      if (!isPaid && isAfter(today, paymentDeadline)) {
        unpaidMonths.push(usageMonth);
      }
    }

    const lastDeadline = unpaidMonths.length > 0
      ? setDate(addMonths(unpaidMonths[0], 1), 5)
      : null;

    const delayDays = lastDeadline ? differenceInDays(today, lastDeadline) : 0;
    const delayMonths = unpaidMonths.length;

    return {
      unpaidMonths,
      delayDays,
      delayMonths,
      isLate: unpaidMonths.length > 0
    };
  };

  const preparePayment = (loc: Location) => {
    const status = getLocationStatus(loc);
    setSelectedLocation(loc);
    // Default to first unpaid month, or today if everything is paid
    setSelectedMonth(status.unpaidMonths.length > 0 ? status.unpaidMonths[0] : new Date());
    setIsPayDialogOpen(true);
  };

  const filteredLocations = locations.filter(l => {
    const locataireNom = l.locataire?.nom_complet || "";
    const logementTitre = l.logement?.titre || "";

    const matchesSearch =
      locataireNom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      logementTitre.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesVille = !filterVille || l.logement?.ville === filterVille;
    const matchesCommune = filterCommune === "all" || l.logement?.commune === filterCommune;

    return l.statut === 'actif' && matchesSearch && matchesVille && matchesCommune;
  });

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestion des Prestations & Loyers</h1>
          <p className="text-muted-foreground mt-1">
            Suivi des paiements post-usage, gestion des retards et historiques.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate("/payouts")} className="gap-2">
            <History className="h-4 w-4" />
            Historique Payouts
          </Button>
          <Button onClick={fetchData} variant="secondary" className="gap-2">
            <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
            Actualiser
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-primary uppercase tracking-wider">Locations Actives</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{locations.filter(l => l.statut === 'actif').length}</div>
          </CardContent>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-600 uppercase tracking-wider">En retard de paiement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700">
              {locations.filter(l => l.statut === 'actif' && getLocationStatus(l).isLate).length}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-600 uppercase tracking-wider">À jour</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">
              {locations.filter(l => l.statut === 'actif' && !getLocationStatus(l).isLate).length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <CardTitle>Liste du Suivi Locatif</CardTitle>
            <div className="flex flex-wrap gap-2 items-center">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 h-9"
                />
              </div>

              {/* VILLE - COMBOBOX SEARCHABLE */}
              <Popover open={openVilleCombo} onOpenChange={setOpenVilleCombo}>
                <PopoverTrigger asChild>
                  <Button variant="outline" role="combobox" aria-expanded={openVilleCombo} className="w-[180px] justify-between h-9">
                    {filterVille || "Toutes villes"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[180px] p-0">
                  <Command>
                    <CommandInput placeholder="Chercher ville..." />
                    <CommandEmpty>Ville introuvable.</CommandEmpty>
                    <CommandGroup>
                      <CommandItem onSelect={() => { setFilterVille(""); setOpenVilleCombo(false); }}>
                        <Check className={cn("mr-2 h-4 w-4", filterVille === "" ? "opacity-100" : "opacity-0")} />
                        Toutes villes
                      </CommandItem>
                      {villes.map((ville) => (
                        <CommandItem
                          key={ville}
                          value={ville}
                          onSelect={(currentValue) => {
                            setFilterVille(ville === filterVille ? "" : ville);
                            setOpenVilleCombo(false);
                          }}
                        >
                          <Check className={cn("mr-2 h-4 w-4", filterVille === ville ? "opacity-100" : "opacity-0")} />
                          {ville}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>

              <Select value={filterCommune} onValueChange={setFilterCommune} disabled={!filterVille}>
                <SelectTrigger className="w-[150px] h-9">
                  <SelectValue placeholder="Commune" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes communes</SelectItem>
                  {communes
                    .filter(c => !filterVille || filterVille === 'all' || logements.some(l => l.ville === filterVille && l.commune === c))
                    .map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)
                  }
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead>Locataire & Bien</TableHead>
                  <TableHead>Propriétaire</TableHead>
                  <TableHead>Loyer à payer</TableHead>
                  <TableHead>Statut & Retard</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLocations.map((loc) => {
                  const status = getLocationStatus(loc);
                  return (
                    <TableRow key={loc.id} className="group transition-colors">
                      <TableCell>
                        <div className="font-bold text-foreground">{loc.locataire?.nom_complet}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <Home className="h-3 w-3" />
                          {loc.logement?.titre}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-medium">{loc.logement?.proprietaire?.nom_complet}</div>
                        <div className="text-[10px] text-muted-foreground">Contact: {loc.logement?.proprietaire?.contact}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-black text-primary">{loc.montant_loyer.toLocaleString()} F</div>
                        <div className="text-[10px] text-muted-foreground italic">Caution: {loc.caution_versee?.toLocaleString()} F</div>
                      </TableCell>
                      <TableCell>
                        {status.isLate ? (
                          <div className="space-y-1">
                            <Badge variant="destructive" className="gap-1 px-2">
                              <AlertTriangle className="h-3 w-3" />
                              {status.delayMonths} mois impayé{status.delayMonths > 1 ? 's' : ''}
                            </Badge>
                            <div className="text-[10px] font-bold text-red-600 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Retard de {status.delayDays} jour{status.delayDays > 1 ? 's' : ''}
                            </div>
                          </div>
                        ) : (
                          <Badge variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-200 border-none gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            À jour
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 gap-2 hover:bg-primary/10 hover:text-primary transition-all"
                            onClick={() => navigate(`/prestations/${loc.logement?.id}`)}
                          >
                            Détails & Paiements
                          </Button>
                          <Button
                            size="sm"
                            className="h-8 gap-2 bg-green-600 hover:bg-green-700 font-bold shadow-sm"
                            onClick={() => preparePayment(loc)}
                          >
                            Payer
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* MODAL DÉTAILS - MOIS IMPAYÉS */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="sm:max-w-[600px] rounded-2xl p-0 overflow-hidden border-none shadow-2xl">
          {selectedLocation && (
            <>
              <div className="p-6 bg-primary/5 border-b border-primary/10">
                <DialogHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-white rounded-xl shadow-sm border border-primary/20">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <DialogTitle className="text-xl font-bold">{selectedLocation.locataire?.nom_complet}</DialogTitle>
                      <DialogDescription className="flex items-center gap-1 mt-0.5">
                        <Home className="h-3 w-3" /> {selectedLocation.logement?.titre}
                      </DialogDescription>
                    </div>
                  </div>
                </DialogHeader>
              </div>

              <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
                <div className="space-y-4">
                  <h3 className="font-bold flex items-center gap-2 text-red-600">
                    <AlertTriangle className="h-4 w-4" />
                    Liste des mois en attente de paiement
                  </h3>
                  <div className="grid gap-3">
                    {getLocationStatus(selectedLocation).unpaidMonths.map((month, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 rounded-xl border bg-card hover:border-primary/50 transition-all group">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-muted rounded-lg group-hover:bg-primary/10 transition-colors">
                            <Calendar className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                          </div>
                          <div>
                            <div className="font-bold text-sm capitalize">
                              {format(month, 'MMMM yyyy', { locale: fr })}
                            </div>
                            <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Loyer Échu</div>
                          </div>
                        </div>
                        <div className="font-black text-primary">{selectedLocation.montant_loyer.toLocaleString()} F</div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-[10px] rounded-full mt-1 border-primary/30 text-primary hover:bg-primary-foreground"
                          onClick={() => { setSelectedMonth(month); setIsPayDialogOpen(true); }}
                        >
                          Enregistrer paiement
                        </Button>
                      </div>
                    ))}
                    {getLocationStatus(selectedLocation).unpaidMonths.length === 0 && (
                      <div className="text-center py-10 bg-muted/20 rounded-2xl border border-dashed text-muted-foreground italic">
                        Tous les mois sont à jour pour ce locataire.
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                <div className="bg-muted/30 p-4 rounded-2xl space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Caution Totale :</span>
                    <span className="font-bold">{selectedLocation.caution_versee?.toLocaleString()} F</span>
                  </div>
                  <div className="flex justify-between text-sm text-primary">
                    <span className="font-medium underline decoration-primary/30 underline-offset-4">Avance caution (2 mois) :</span>
                    <span className="font-bold">{(selectedLocation.montant_loyer * 2).toLocaleString()} F</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground italic leading-relaxed">
                    Note: 2 mois de caution sont réservés comme avance pour la fin de contrat.
                  </p>
                </div>
              </div>

              <DialogFooter className="p-6 bg-muted/10 border-t flex gap-2">
                <Button variant="ghost" onClick={() => setIsDetailsOpen(false)} className="rounded-xl flex-1">Fermer</Button>
                <Button className="rounded-xl flex-1 shadow-lg shadow-primary/20">Imprimer facture retard</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* DIALOG DE CONFIRMATION DE PAIEMENT */}
      <Dialog open={isPayDialogOpen} onOpenChange={setIsPayDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Enregistrer un Paiement</DialogTitle>
            <DialogDescription>
              Paiement du loyer de <strong>{selectedMonth && format(selectedMonth, 'MMMM yyyy', { locale: fr })}</strong>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 bg-primary/5 rounded-xl space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Montant Loyer :</span>
                <span className="font-bold text-lg">{selectedLocation?.montant_loyer.toLocaleString()} F</span>
              </div>
              <Separator className="bg-primary/20" />
              <div className="flex justify-between items-center text-sm pt-2">
                <span className="text-muted-foreground">Locataire :</span>
                <span className="font-medium">{selectedLocation?.locataire?.nom_complet}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="commission" className="text-xs font-bold uppercase text-muted-foreground">Commission (%)</Label>
                <div className="relative">
                  <Input
                    id="commission"
                    type="number"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(parseFloat(e.target.value) || 0)}
                    className="pr-8"
                  />
                  <span className="absolute right-3 top-2.5 text-xs font-bold text-muted-foreground">%</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="taxes" className="text-xs font-bold uppercase text-muted-foreground">Taxes (Facultatif)</Label>
                <Input
                  id="taxes"
                  type="number"
                  value={taxAmount}
                  onChange={(e) => setTaxAmount(parseFloat(e.target.value) || 0)}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="bg-muted p-4 rounded-xl space-y-2 mt-4">
              <div className="flex justify-between text-sm">
                <span>Commission Agence :</span>
                <span className="font-bold text-primary">
                  +{((selectedLocation?.montant_loyer || 0) * commissionRate / 100).toLocaleString()} F
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Taxes :</span>
                <span className="font-bold text-muted-foreground">
                  +{taxAmount.toLocaleString()} F
                </span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-black pt-2">
                <span>TOTAL ENCAISSÉ :</span>
                <span>
                  {((selectedLocation?.montant_loyer || 0) + ((selectedLocation?.montant_loyer || 0) * commissionRate / 100) + taxAmount).toLocaleString()} F
                </span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPayDialogOpen(false)}>Annuler</Button>
            <Button onClick={handleRegisterPayment} disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Valider & Télécharger Reçu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div >
  );
};

export default Prestations;
