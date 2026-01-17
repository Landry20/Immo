import { useEffect, useState } from "react";
import { clientPortalApi } from "@/services/ClientPortalService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Calendar, Wallet, MapPin, Building2, ShieldCheck } from "lucide-react";
import { PageLoader } from "@/components/PageLoader";
import { motion } from "framer-motion";

export default function TenantLease() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        clientPortalApi.getDashboard().then(setData).finally(() => setLoading(false));
    }, []);

    if (loading) return <PageLoader />;

    const location = data?.location;

    if (!location) {
        return (
            <div className="h-[60vh] flex flex-col items-center justify-center text-center p-8 bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800">
                <FileText className="w-20 h-20 text-slate-200 mb-6" />
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">Aucun contrat actif</h3>
                <p className="text-slate-500 font-medium max-w-sm">Vous n'avez pas de contrat de location actif enregistré pour le moment.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-10">
            <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800">
                <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white mb-2">Mon Contrat</h2>
                <p className="text-slate-500 dark:text-slate-400 font-medium text-[11px] md:text-base">Détails de votre bail et de votre logement actuel.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-800 rounded-[2rem] overflow-hidden">
                        <CardHeader className="p-8 border-b border-slate-50 dark:border-slate-700">
                            <CardTitle className="text-xl font-black flex items-center gap-3">
                                <Building2 className="w-6 h-6 text-primary" />
                                Détails du Logement
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Titre du Bien</span>
                                        <span className="text-lg font-bold text-slate-900 dark:text-white">{location.logement?.titre}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Adresse</span>
                                        <div className="flex items-center gap-2">
                                            <MapPin className="w-4 h-4 text-primary" />
                                            <span className="font-bold text-slate-700 dark:text-slate-300">{location.logement?.adresse}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Type</span>
                                        <span className="font-bold text-slate-700 dark:text-slate-300">{location.logement?.type_logement || 'Appartement'}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Loyer Mensuel</span>
                                        <span className="text-2xl font-black text-primary">{location.logement?.prix.toLocaleString()} FCFA</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-800 rounded-[2rem] overflow-hidden">
                        <CardHeader className="p-8 border-b border-slate-50 dark:border-slate-700">
                            <CardTitle className="text-xl font-black flex items-center gap-3">
                                <ShieldCheck className="w-6 h-6 text-emerald-500" />
                                Conditions du Bail
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center text-blue-600">
                                        <Calendar className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black text-slate-400 uppercase mb-1">Date d'Entrée</p>
                                        <p className="font-bold text-slate-900 dark:text-white">{new Date(location.date_entree).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center text-amber-600">
                                        <Wallet className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-black text-slate-400 uppercase mb-1">Caution Versée</p>
                                        <p className="font-bold text-slate-900 dark:text-white">{(location.logement?.prix * (location.logement?.mois_caution || 1)).toLocaleString()} FCFA</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-8">
                    <div className="bg-gradient-to-br from-primary to-accent rounded-[2.5rem] p-10 text-white shadow-2xl shadow-primary/20">
                        <h4 className="text-2xl font-black mb-4">Statut Balance</h4>
                        <div className="space-y-6">
                            <div>
                                <p className="text-white/70 text-sm font-bold uppercase tracking-widest mb-1">Solde Actuel</p>
                                <p className="text-4xl font-black">0 FCFA</p>
                            </div>
                            <div className="pt-6 border-t border-white/20">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm font-bold text-white/80">Dernier Paiement</span>
                                    <span className="text-xs font-black bg-white/20 px-3 py-1 rounded-full">VALIDE</span>
                                </div>
                                <p className="text-xl font-bold">{location.logement?.prix.toLocaleString()} FCFA</p>
                            </div>
                        </div>
                    </div>

                    <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-800 rounded-[2rem] overflow-hidden p-8 text-center">
                        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mx-auto mb-6">
                            <FileText className="w-8 h-8" />
                        </div>
                        <h4 className="text-xl font-black mb-2 text-slate-900 dark:text-white">Documents de Bail</h4>
                        <p className="text-sm text-slate-500 font-medium mb-6">Téléchargez votre contrat signé et vos annexes.</p>
                        <button className="w-full py-4 rounded-2xl bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white font-bold hover:bg-primary hover:text-white transition-all">
                            Télécharger (PDF)
                        </button>
                    </Card>
                </div>
            </div>
        </div>
    );
}
