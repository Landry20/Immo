import { useState, useEffect } from "react";
// import { MainLayout } from "@/components/MainLayout"; // Removed to avoid double header
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Search, ArrowLeft, Calendar, Filter, Download } from "lucide-react";
import { format, startOfMonth, endOfMonth, subMonths, isWithinInterval, startOfYear, endOfYear, startOfQuarter, endOfQuarter } from "date-fns";
import { fr } from "date-fns/locale";
import { geographyApi } from "@/services/GeographyService";
import { prestationsApi } from "@/services/PrestationService";
import type { Ville, Commune } from "@/services/GeographyService";
import type { Prestation } from "@/services/PrestationService";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function PayoutsHistory() {
    const navigate = useNavigate();
    const [prestations, setPrestations] = useState<Prestation[]>([]);
    const [villes, setVilles] = useState<Ville[]>([]);
    const [communes, setCommunes] = useState<Commune[]>([]);

    // Filters
    const [selectedVille, setSelectedVille] = useState<string>("");
    const [selectedCommune, setSelectedCommune] = useState<string>("all");
    const [periodType, setPeriodType] = useState<"month" | "quarter" | "year">("month");
    const [periodValue, setPeriodValue] = useState<string>(format(new Date(), "yyyy-MM"));
    const [paymentStatus, setPaymentStatus] = useState<"all" | "paid" | "unpaid">("all");
    const [openVilleCombo, setOpenVilleCombo] = useState(false);

    useEffect(() => {
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            const [villesData, prestationsData] = await Promise.all([
                geographyApi.getVilles(),
                prestationsApi.getAll()
            ]);
            setVilles(villesData);
            setPrestations(prestationsData);
        } catch (error) {
            console.error("Error fetching data", error);
        }
    };

    useEffect(() => {
        if (selectedVille) {
            const villeId = villes.find(v => v.nom === selectedVille)?.id;
            if (villeId) {
                geographyApi.getCommunes(villeId).then(setCommunes);
            }
        } else {
            setCommunes([]);
        }
    }, [selectedVille, villes]);

    // Filtering Logic
    const filteredPrestations = prestations.filter(p => {
        // 1. Geography Filter
        const matchVille = !selectedVille || p.logement?.ville === selectedVille;
        const matchCommune = selectedCommune === "all" || p.logement?.commune === selectedCommune;

        // 2. Period Filter
        let matchPeriod = true;
        const dateEntree = new Date(p.date_entree);

        if (periodType === "month") {
            matchPeriod = format(dateEntree, "yyyy-MM") === periodValue;
        } else if (periodType === "year") {
            matchPeriod = format(dateEntree, "yyyy") === periodValue;
        } else if (periodType === "quarter") {
            // value format: "yyyy-Qx"
            const [year, quarter] = periodValue.split("-Q");
            const qStart = startOfQuarter(new Date(parseInt(year), (parseInt(quarter) - 1) * 3));
            const qEnd = endOfQuarter(new Date(parseInt(year), (parseInt(quarter) - 1) * 3));
            matchPeriod = isWithinInterval(dateEntree, { start: qStart, end: qEnd });
        }

        // 3. Status Filter (Currently prestations are mostly 'paid' history, 
        // but if we were tracking unpaid here we'd compare against expected payments. 
        // For now assuming existing prestations are 'paid' except if specifically marked otherwise or if we are listing expected rents vs actual)
        // The requirement is "sub-menu of those who haven't paid and paid".
        // Since 'Prestation' table usually records PAYMENTS, 'paid' is default. 
        // 'Unpaid' would imply checking active locations against this list.
        // For this specific page which is "History", we mostly show what IS paid. 
        // To show "Unpaid", we would need to generate "Expected Prestations". 
        // Let's implement filtering based on what we have: 'actif' (Paid/Valid) vs 'en_attente' (Pending/Unpaid?).
        // Or strictly rely on the 'statut' field.
        const matchStatus = paymentStatus === "all" ||
            (paymentStatus === "paid" && p.statut === "actif") ||
            (paymentStatus === "unpaid" && p.statut === "en_attente");

        return matchVille && matchCommune && matchPeriod && matchStatus;
    });

    // Statistics
    const totalAmount = filteredPrestations.reduce((acc, curr) => acc + curr.montant, 0);
    const totalCommission = filteredPrestations.reduce((acc, curr) => acc + (curr.commission_amount || 0), 0);

    const exportPDF = async () => {
        try {
            await prestationsApi.exportHistory({
                ville: selectedVille,
                commune: selectedCommune,
                period_type: periodType,
                period_value: periodValue,
                statut: paymentStatus
            });
        } catch (error) {
            console.error("Erreur lors de l'export PDF", error);
        }
    };

    return (
        // <MainLayout> -> Removed MainLayout wrapper
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => navigate("/prestations")}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Retour
                </Button>
                <h1 className="text-3xl font-bold tracking-tight">Historique des Payouts</h1>
            </div>

            {/* --- FILTER BAR --- */}
            <div className="bg-white p-4 rounded-lg shadow-sm border flex flex-wrap gap-4 items-end">
                {/* Ville Selector with Search */}
                <div className="space-y-2 flex-1 min-w-[200px]">
                    <Label>Ville</Label>
                    <Popover open={openVilleCombo} onOpenChange={setOpenVilleCombo}>
                        <PopoverTrigger asChild>
                            <Button variant="outline" role="combobox" aria-expanded={openVilleCombo} className="w-full justify-between">
                                {selectedVille || "Toutes les villes"}
                                <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[200px] p-0">
                            <Command>
                                <CommandInput placeholder="Rechercher ville..." />
                                <CommandEmpty>Aucune ville trouvée.</CommandEmpty>
                                <CommandGroup>
                                    <CommandItem onSelect={() => { setSelectedVille(""); setOpenVilleCombo(false); }}>
                                        Toutes les villes
                                    </CommandItem>
                                    {villes.map((ville) => (
                                        <CommandItem
                                            key={ville.id}
                                            value={ville.nom}
                                            onSelect={(currentValue) => {
                                                setSelectedVille(currentValue === selectedVille ? "" : currentValue);
                                                setOpenVilleCombo(false);
                                            }}
                                        >
                                            <CheckCircle2
                                                className={cn("mr-2 h-4 w-4", selectedVille === ville.nom ? "opacity-100" : "opacity-0")}
                                            />
                                            {ville.nom}
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Commune Selector (Dependent) */}
                <div className="space-y-2 flex-1 min-w-[200px]">
                    <Label>Commune</Label>
                    <Select value={selectedCommune} onValueChange={setSelectedCommune} disabled={!selectedVille}>
                        <SelectTrigger><SelectValue placeholder="Toutes communes" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Toutes communes</SelectItem>
                            {communes.map(c => <SelectItem key={c.id} value={c.nom}>{c.nom}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>

                {/* Period Type */}
                <div className="space-y-2 w-[150px]">
                    <Label>Période</Label>
                    <Select value={periodType} onValueChange={(v: any) => setPeriodType(v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="month">Mensuel</SelectItem>
                            <SelectItem value="quarter">Trimestriel</SelectItem>
                            <SelectItem value="year">Annuel</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Period Value Selector */}
                <div className="space-y-2 w-[180px]">
                    <Label>Date</Label>
                    {periodType === "month" && (
                        <Input type="month" value={periodValue} onChange={(e) => setPeriodValue(e.target.value)} />
                    )}
                    {periodType === "year" && (
                        <Select value={periodValue} onValueChange={setPeriodValue}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {[0, 1, 2, 3, 4].map(i => {
                                    const y = (new Date().getFullYear() - i).toString();
                                    return <SelectItem key={y} value={y}>{y}</SelectItem>
                                })}
                            </SelectContent>
                        </Select>
                    )}
                    {periodType === "quarter" && (
                        <Select value={periodValue} onValueChange={setPeriodValue}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {["1", "2", "3", "4"].map(q => {
                                    const y = new Date().getFullYear();
                                    return <SelectItem key={q} value={`${y}-Q${q}`}>T{q} {y}</SelectItem>
                                })}
                            </SelectContent>
                        </Select>
                    )}
                </div>

                {/* Status Filter */}
                {/* Status Filter - Converted to Tabs as "Sub-menus" */}
                <div className="flex-1 min-w-[300px] flex justify-center">
                    <Tabs value={paymentStatus} onValueChange={(v: any) => setPaymentStatus(v)} className="w-full">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="all">Tous</TabsTrigger>
                            <TabsTrigger value="paid" className="data-[state=active]:bg-green-100 data-[state=active]:text-green-800">Payés</TabsTrigger>
                            <TabsTrigger value="unpaid" className="data-[state=active]:bg-red-100 data-[state=active]:text-red-800">Impayés</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>

                <Button onClick={exportPDF} variant="outline" className="ml-auto">
                    <Download className="mr-2 h-4 w-4" /> Export PDF
                </Button>
            </div>

            {/* --- STATS CARDS --- */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Encaissé</CardTitle></CardHeader>
                    <CardContent><div className="text-2xl font-bold text-green-600">{totalAmount.toLocaleString()} FCFA</div></CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Commissions Agence</CardTitle></CardHeader>
                    <CardContent><div className="text-2xl font-bold text-blue-600">{totalCommission.toLocaleString()} FCFA</div></CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Transactions</CardTitle></CardHeader>
                    <CardContent><div className="text-2xl font-bold">{filteredPrestations.length}</div></CardContent>
                </Card>
            </div>

            {/* --- DATA TABLE --- */}
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Locataire / Bien</TableHead>
                                <TableHead>Désignation</TableHead>
                                <TableHead className="text-right">Montant</TableHead>
                                <TableHead className="text-right">Commission</TableHead>
                                <TableHead className="text-center">Statut</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredPrestations.length === 0 ? (
                                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Aucune donnée pour cette période</TableCell></TableRow>
                            ) : (
                                filteredPrestations.map((p) => (
                                    <TableRow key={p.id}>
                                        <TableCell>
                                            <div className="font-medium">{format(new Date(p.date_entree), "dd MMM yyyy", { locale: fr })}</div>
                                            <div className="text-xs text-muted-foreground">{p.logement?.ville}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">{p.lokataire?.nom_complet}</div>
                                            <div className="text-xs text-muted-foreground">{p.logement?.titre}</div>
                                        </TableCell>
                                        <TableCell>{p.libelle_prestation}</TableCell>
                                        <TableCell className="text-right font-bold">{p.montant.toLocaleString()} F</TableCell>
                                        <TableCell className="text-right text-muted-foreground">{(p.commission_amount || 0).toLocaleString()} F</TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant={p.statut === "actif" ? "default" : "secondary"}>
                                                {p.statut === "actif" ? "Payé" : "En attente"}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
