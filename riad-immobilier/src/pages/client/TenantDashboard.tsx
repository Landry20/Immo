import { useEffect, useState } from "react";
import { clientPortalApi, ClientDashboardData } from "@/services/ClientPortalService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Home, FileText, CreditCard, Calendar, Clock, ArrowRight, Download, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/PageLoader";
import { motion } from "framer-motion";

export default function TenantDashboard() {
    const [data, setData] = useState<ClientDashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        clientPortalApi.getDashboard().then(setData).finally(() => setLoading(false));
    }, []);

    if (loading) return <PageLoader />;

    const location = data?.location;

    return (
        <div className="space-y-8 pb-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="text-center lg:text-left">
                    <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-2">
                        Bonjour, <span className="text-primary">{data?.nom_complet}</span> 👋
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-sm md:text-base">
                        Bienvenue dans votre espace locataire.
                    </p>
                </div>
                <div className="flex items-center justify-center gap-3 bg-emerald-50 dark:bg-emerald-900/20 px-6 py-3 rounded-2xl border border-emerald-100 dark:border-emerald-800/30">
                    <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider text-xs">Paiement à jour</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2 border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem] overflow-hidden">
                    <CardHeader className="p-8 pb-4 border-b border-slate-50 dark:border-slate-800">
                        <CardTitle className="text-xl font-bold flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                                <Home className="w-5 h-5" />
                            </div>
                            Ma Location Actuelle
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8">
                        {location ? (
                            <div className="grid md:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Le Bien</p>
                                        <h4 className="text-xl font-bold text-slate-900 dark:text-white">{location.logement?.nom}</h4>
                                        <p className="text-slate-500 font-medium">{location.logement?.adresse}</p>
                                    </div>
                                    <div className="flex gap-8">
                                        <div>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Loyer</p>
                                            <p className="text-2xl font-black text-primary">{location.loyer} FCFA</p>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Date limite</p>
                                            <p className="text-lg font-bold">Le 05 du mois</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-[1.5rem] p-6 space-y-4">
                                    <h5 className="font-bold flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-primary" />
                                        Prochaine échéance
                                    </h5>
                                    <div className="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 flex justify-between items-center shadow-sm">
                                        <div>
                                            <p className="font-bold">Loyers de Février</p>
                                            <p className="text-xs text-slate-500">Sous 18 jours</p>
                                        </div>
                                        <ArrowRight className="w-4 h-4 text-primary" />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-10">
                                <p className="text-slate-400 font-medium">Aucune location active trouvée</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem] overflow-hidden">
                    <CardHeader className="p-8 pb-4">
                        <CardTitle className="text-xl font-bold">Actions Rapides</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 space-y-3">
                        <button className="w-full flex items-center justify-between p-5 rounded-2xl bg-primary/5 text-primary hover:bg-primary hover:text-white transition-all group min-h-[4.5rem]">
                            <div className="flex items-center gap-4 text-left font-bold">
                                <FileText className="w-5 h-5" />
                                <span className="text-sm sm:text-base">Dernière Quittance</span>
                            </div>
                            <Download className="w-5 h-5 group-hover:scale-110 transition-transform flex-shrink-0" />
                        </button>
                        <button className="w-full flex items-center justify-between p-5 rounded-2xl bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 hover:bg-amber-600 hover:text-white transition-all group min-h-[4.5rem]">
                            <div className="flex items-center gap-4 text-left font-bold">
                                <MessageSquare className="w-5 h-5" />
                                <span className="text-sm sm:text-base">Signaler un incident</span>
                            </div>
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform flex-shrink-0" />
                        </button>
                        <button className="w-full flex items-center justify-between p-5 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white transition-all group min-h-[4.5rem]">
                            <div className="flex items-center gap-4 text-left font-bold">
                                <CreditCard className="w-5 h-5" />
                                <span className="text-sm sm:text-base">Historique de paiement</span>
                            </div>
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform flex-shrink-0" />
                        </button>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem] overflow-hidden">
                <CardHeader className="p-8 pb-4 border-b border-slate-50 dark:border-slate-800">
                    <CardTitle className="text-xl font-bold flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                            <FileText className="w-5 h-5" />
                        </div>
                        Historique des Quittances
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-8">
                    <div className="overflow-x-auto -mx-4 px-4 pb-4">
                        <table className="w-full text-left min-w-[600px]">
                            <thead>
                                <tr className="border-b border-slate-100 dark:border-slate-800">
                                    <th className="py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Période</th>
                                    <th className="py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Montant</th>
                                    <th className="py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Date de paiement</th>
                                    <th className="py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                                {data?.rent_history && data.rent_history.length > 0 ? (
                                    data.rent_history.map((prestation) => (
                                        <tr key={prestation.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="py-6">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <p className="font-bold text-slate-900 dark:text-white">
                                                        {new Date(prestation.date_entree).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                                                    </p>
                                                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500 rounded uppercase tracking-wider">
                                                        {prestation.immobiliere?.nom || 'Agence'}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-500">Quittance #QT-{new Date(prestation.created_at).getFullYear()}-{prestation.id.toString().padStart(4, '0')}</p>
                                            </td>
                                            <td className="py-6 font-bold text-primary">{prestation.montant.toLocaleString()} FCFA</td>
                                            <td className="py-6 text-slate-500 font-medium">{new Date(prestation.created_at).toLocaleDateString('fr-FR')}</td>
                                            <td className="py-6 text-right">
                                                <Button
                                                    onClick={() => window.open(`${import.meta.env.VITE_API_URL}/client-portal/quittance/${prestation.id}/pdf`, '_blank')}
                                                    variant="ghost"
                                                    size="sm"
                                                    className="rounded-xl font-bold flex items-center gap-2 hover:bg-primary/10 hover:text-primary transition-colors"
                                                >
                                                    <Download className="w-4 h-4" />
                                                    Télécharger
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} className="py-10 text-center text-slate-400 font-medium">
                                            Aucun historique de paiement disponible
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
