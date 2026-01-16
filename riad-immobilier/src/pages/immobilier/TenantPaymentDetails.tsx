import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
// import { MainLayout } from "@/components/MainLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, User, Home, Calendar, CheckCircle2, XCircle, Download, Clock, AlertTriangle, AlertCircle } from "lucide-react";
import { format, eachMonthOfInterval, startOfMonth, isSameMonth, subMonths, isBefore, addMonths, startOfQuarter, endOfQuarter, isWithinInterval } from "date-fns";
import { fr } from "date-fns/locale";
import { prestationsApi } from "@/services/PrestationService";
import { locationsApi } from "@/services/LocationService";
import type { Prestation } from "@/services/PrestationService";
import type { Location as LocationContract } from "@/services/LocationService";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

export default function TenantPaymentDetails() {
    const { locationId } = useParams();
    const navigate = useNavigate();
    const [payments, setPayments] = useState<Prestation[]>([]);
    const [location, setLocation] = useState<LocationContract | null>(null);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<"monthly" | "quarterly">("monthly");

    useEffect(() => {
        const fetchData = async () => {
            if (!locationId) return;
            try {
                setLoading(true);
                // 1. Fetch Location info (Contract)
                const locationsData = await locationsApi.getAll();
                const foundLocation = locationsData.find(l => l.logement_id === Number(locationId) || l.id === Number(locationId));
                // Note: The param passed from Prestations.tsx is 'loc.logement?.id'. Ideally we should pass loc.id.
                // But let's handle finding by logement_id if loc.id isn't directly matching.
                // Assuming passed ID is Logement ID for now based on previous Step. Or we can fix previous step to pass Location ID.

                if (foundLocation) {
                    setLocation(foundLocation);

                    // 2. Fetch Payments (Prestations) for this location/logement
                    const allPrestations = await prestationsApi.getAll();
                    const filtered = allPrestations.filter(p =>
                        // Note: Prestation uses 'lokataire_id' (with k) while Location uses 'locataire_id' (with c) usually.
                        // Check api.ts interfaces. Prestation has lokataire_id. Location has locataire_id.
                        p.logement_id === foundLocation.logement_id &&
                        p.lokataire_id === foundLocation.locataire_id
                    );
                    setPayments(filtered);
                }
            } catch (error) {
                console.error("Error fetching details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [locationId]);

    // Generate timeline
    const generateTimeline = () => {
        if (!location) return [];

        const startDate = new Date(location.date_debut); // Contract start
        const endDate = new Date(); // Today (or contract end if ended)

        // Ensure we start from the first of the month
        const start = startOfMonth(startDate);
        const end = startOfMonth(endDate);

        if (isBefore(end, start)) return [];

        const months = eachMonthOfInterval({ start, end });

        // Sort descending (most recent first)
        return months.reverse().map(monthDate => {
            const paidPrestation = payments.find(p => isSameMonth(new Date(p.date_entree), monthDate) && p.statut === 'actif');
            const pendingPrestation = payments.find(p => isSameMonth(new Date(p.date_entree), monthDate) && p.statut === 'en_attente');

            let status: 'paid' | 'pending' | 'unpaid' = 'unpaid';
            if (paidPrestation) status = 'paid';
            else if (pendingPrestation) status = 'pending';

            return {
                date: monthDate,
                formatted: format(monthDate, 'MMMM yyyy', { locale: fr }),
                amountDue: location.montant_loyer,
                amountPaid: paidPrestation?.montant || 0,
                status,
                prestation: paidPrestation || pendingPrestation
            };
        });
    };

    const monthlyTimeline = generateTimeline();

    // Generate Quarterly
    const generateQuarterly = () => {
        if (!monthlyTimeline.length) return [];

        const quarters: any[] = [];
        let currentQuarterPoints: any[] = [];
        let currentQStart = startOfQuarter(monthlyTimeline[0].date);

        // Grouping logic can be complex with reverse order. Simpler: group by YYYY-Qx
        const groupings = new Map();

        monthlyTimeline.forEach(item => {
            const qStart = startOfQuarter(item.date);
            const key = format(qStart, 'yyyy-QQQ'); // 2026-Q1
            if (!groupings.has(key)) {
                groupings.set(key, {
                    label: `Trimestre ${format(qStart, 'Q yyyy')}`,
                    items: [],
                    totalDue: 0,
                    totalPaid: 0,
                    status: 'paid' // default, will downgrade if unpaid found
                });
            }
            const group = groupings.get(key);
            group.items.push(item);
            group.totalDue += item.amountDue;
            group.totalPaid += item.amountPaid;
            if (item.status !== 'paid') group.status = 'partial'; // simplified
        });

        return Array.from(groupings.values());
    };

    const quarterlyTimeline = generateQuarterly();


    if (loading) {
        return (
            <div className="space-y-6">
                <div className="space-y-6">
                    <Skeleton className="h-10 w-32" />
                    <div className="grid gap-6 md:grid-cols-2">
                        <Skeleton className="h-40" />
                        <Skeleton className="h-40" />
                    </div>
                    <Skeleton className="h-[400px]" />
                </div>
            </div>
        )
    }

    if (!location) {
        return (
            <div className="p-8 text-center text-muted-foreground">
                Location introuvable ou ID invalide.
                <Button variant="link" onClick={() => navigate("/prestations")}>Retour</Button>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => navigate("/prestations")}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Retour aux Prestations
                </Button>
                <h1 className="text-2xl font-bold">Détails des Paiements</h1>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <User className="h-5 w-5 text-primary" />
                            {location.locataire?.nom_complet}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1">
                            <Home className="h-4 w-4" /> {location.logement?.titre} ({location.logement?.ville})
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Loyer Mensuel :</span>
                            <span className="font-bold">{location.montant_loyer.toLocaleString()} FCFA</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Début Contrat :</span>
                            <span>{format(new Date(location.date_debut), 'dd MMMM yyyy', { locale: fr })}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Contact :</span>
                            <span>{location.locataire?.numero}</span>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg">Statut Global</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="h-5 w-5 text-green-600" />
                                <span className="font-medium">Mois Payés</span>
                            </div>
                            <span className="font-bold text-lg">{monthlyTimeline.filter(m => m.status === 'paid').length}</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-red-50 text-red-700 rounded-lg">
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5" />
                                <span className="font-medium">Impayés / Retard</span>
                            </div>
                            <span className="font-bold text-lg">{monthlyTimeline.filter(m => m.status !== 'paid').length}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Échéancier des Paiements</CardTitle>
                        <Tabs value={viewMode} onValueChange={(v: any) => setViewMode(v)}>
                            <TabsList>
                                <TabsTrigger value="monthly">Mensuel</TabsTrigger>
                                <TabsTrigger value="quarterly">Trimestriel</TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>
                </CardHeader>
                <CardContent>
                    {viewMode === 'monthly' ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Période</TableHead>
                                    <TableHead className="text-right">Montant Dû</TableHead>
                                    <TableHead className="text-right">Montant Payé</TableHead>
                                    <TableHead className="text-center">Statut</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {monthlyTimeline.map((item, idx) => (
                                    <TableRow key={idx}>
                                        <TableCell className="font-medium capitalize">{item.formatted}</TableCell>
                                        <TableCell className="text-right">{item.amountDue.toLocaleString()} F</TableCell>
                                        <TableCell className="text-right">{item.amountPaid > 0 ? `${item.amountPaid.toLocaleString()} F` : '-'}</TableCell>
                                        <TableCell className="text-center">
                                            {item.status === 'paid' ? (
                                                <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-none">Payé</Badge>
                                            ) : item.status === 'pending' ? (
                                                <Badge variant="secondary" className="bg-orange-100 text-orange-700">En attente</Badge>
                                            ) : (
                                                <Badge variant="destructive">Impayé</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {/* Actions like "Download Receipt" if paid */}
                                            {item.status === 'paid' && item.prestation && (
                                                <Button variant="ghost" size="icon" title="Télécharger reçu" onClick={() => prestationsApi.downloadReceipt(item.prestation!.id)}>
                                                    <Download className="h-4 w-4 text-muted-foreground" />
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="space-y-4">
                            {quarterlyTimeline.map((q, idx) => (
                                <div key={idx} className="border rounded-lg p-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="font-bold text-lg">{q.label}</h3>
                                        <div className="flex gap-4 text-sm">
                                            <div>Total Dû: <strong>{q.totalDue.toLocaleString()} F</strong></div>
                                            <div>Total Payé: <strong className={q.totalPaid < q.totalDue ? "text-red-600" : "text-green-600"}>{q.totalPaid.toLocaleString()} F</strong></div>
                                        </div>
                                    </div>
                                    <Table>
                                        <TableHeader>
                                            <TableRow className="bg-muted/50">
                                                <TableHead>Mois</TableHead>
                                                <TableHead className="text-right">Montant</TableHead>
                                                <TableHead className="text-center">Statut</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {q.items.map((item: any, i: number) => (
                                                <TableRow key={i}>
                                                    <TableCell className="capitalize">{item.formatted}</TableCell>
                                                    <TableCell className="text-right">{item.amountPaid > 0 ? item.amountPaid.toLocaleString() + ' F' : '-'}</TableCell>
                                                    <TableCell className="text-center">
                                                        {item.status === 'paid' ? <CheckCircle2 className="h-4 w-4 text-green-600 inline" /> : <XCircle className="h-4 w-4 text-red-500 inline" />}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

