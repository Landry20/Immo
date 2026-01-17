import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { clientPortalApi, ClientDashboardData } from "@/services/ClientPortalService";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Home, Users, TrendingUp, CheckCircle2, Clock, Calendar, ArrowUpRight, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/PageLoader";
import { motion } from "framer-motion";

export default function OwnerDashboard() {
    const [data, setData] = useState<ClientDashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        clientPortalApi.getDashboard().then(setData).finally(() => setLoading(false));
    }, []);

    if (loading) return <PageLoader />;

    const stats = [
        {
            label: "Total Biens",
            value: data?.stats?.total_biens || 0,
            icon: Building2,
            color: "text-blue-600",
            bg: "bg-blue-100 dark:bg-blue-900/30",
        },
        {
            label: "Biens Loués",
            value: data?.stats?.biens_loues || 0,
            icon: CheckCircle2,
            color: "text-emerald-600",
            bg: "bg-emerald-100 dark:bg-emerald-900/30",
        },
        {
            label: "Revenus (encaissés)",
            value: data?.stats?.revenus_totaux ? `${data.stats.revenus_totaux.toLocaleString()} FCFA` : "0 FCFA",
            icon: TrendingUp,
            color: "text-amber-600",
            bg: "bg-amber-100 dark:bg-amber-900/30",
        },
        {
            label: "Demandes",
            value: "0",
            icon: Clock,
            color: "text-indigo-600",
            bg: "bg-indigo-100 dark:bg-indigo-900/30",
        },
    ];

    return (
        <div className="space-y-8 pb-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 transition-all">
                <div className="text-center lg:text-left">
                    <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white mb-2">
                        Bonjour, <span className="text-primary">{data?.nom_complet}</span> 👋
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-[11px] md:text-base">
                        Voici un aperçu de votre patrimoine immobilier aujourd'hui.
                    </p>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                    <Button
                        onClick={() => window.open(`${import.meta.env.VITE_API_URL}/client-portal/decompte/current/pdf`, '_blank')}
                        className="rounded-2xl font-bold flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white h-12 sm:h-auto"
                    >
                        <Download className="w-5 h-5" />
                        Mon Décompte (PDF)
                    </Button>
                    <div className="flex items-center justify-center gap-3 bg-primary/5 px-6 py-3 rounded-2xl border border-primary/10 h-12 sm:h-auto">
                        <Calendar className="w-5 h-5 text-primary" />
                        <span className="font-bold text-primary text-sm sm:text-base truncate">
                            {new Date().toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' })}
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data?.biens && data.biens.map((bien: any) => (
                    <motion.div
                        key={bien.id}
                        whileHover={{ y: -5 }}
                        className="bg-white dark:bg-slate-800 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all group"
                    >
                        <div className="aspect-video rounded-[1.5rem] bg-slate-100 dark:bg-slate-900 mb-6 overflow-hidden relative">
                            {bien.image ? (
                                <img src={`${import.meta.env.VITE_API_URL}/storage/${bien.image}`} alt={bien.titre} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                    <Home className="w-12 h-12 text-slate-300" />
                                </div>
                            )}
                            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur dark:bg-slate-800/90 px-4 py-2 rounded-xl text-xs font-black text-primary border border-primary/10">
                                {bien.statut === 'libre' ? 'LIBRE' : 'OCCUPÉ'}
                            </div>
                            <div className="absolute bottom-4 left-4 right-4 bg-primary px-3 py-1.5 rounded-lg text-white text-[10px] font-bold uppercase tracking-widest text-center shadow-lg transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                                {bien.immobiliere?.nom || 'Agence Riad'}
                            </div>
                        </div>
                        <h4 className="text-xl font-black text-slate-900 dark:text-white mb-2 line-clamp-1">{bien.titre}</h4>
                        <div className="flex items-center gap-2 text-slate-500 font-medium mb-4">
                            <Building2 className="w-4 h-4 text-primary" />
                            <span className="text-sm">{bien.ville}, {bien.commune}</span>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-top border-slate-100 dark:border-slate-800">
                            <span className="text-lg font-black text-primary">{bien.prix.toLocaleString()} FCFA</span>
                            <Button variant="ghost" className="rounded-xl font-bold text-xs p-2 text-primary hover:bg-primary/5">
                                Gérer <ArrowUpRight className="ml-1 w-4 h-4" />
                            </Button>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem] overflow-hidden group hover:scale-[1.02] transition-all duration-300">
                            <CardContent className="p-8">
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`${stat.bg} ${stat.color} p-4 rounded-2xl group-hover:scale-110 transition-transform`}>
                                        <stat.icon className="w-6 h-6" />
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-800 p-2 rounded-xl">
                                        <ArrowUpRight className="w-4 h-4 text-slate-400" />
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                                        {stat.label}
                                    </p>
                                    <h3 className="text-3xl font-black text-slate-900 dark:text-white">
                                        {stat.value}
                                    </h3>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem] overflow-hidden">
                    <CardHeader className="p-8 pb-4 border-b border-slate-50 dark:border-slate-800">
                        <CardTitle className="text-xl font-bold flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                                <Home className="w-5 h-5" />
                            </div>
                            Mes Biens Récents
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8">
                        {data?.biens && data.biens.length > 0 ? (
                            <div className="space-y-6">
                                {data.biens.slice(0, 3).map((bien: any) => (
                                    <div key={bien.id} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700">
                                        <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden flex-shrink-0">
                                            <Building2 className="w-full h-full p-3 text-slate-400" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-slate-900 dark:text-white truncate">{bien.nom}</h4>
                                            <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{bien.adresse}</p>
                                        </div>
                                        <div>
                                            <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${bien.is_loue ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                                                {bien.is_loue ? 'Loué' : 'Libre'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-10">
                                <p className="text-slate-400 font-medium">Aucun bien enregistré</p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Espace pour d'autres widgets (Revenus, Messagerie, etc.) */}
                <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-900 rounded-[2rem] overflow-hidden bg-gradient-to-br from-primary to-accent text-white">
                    <CardContent className="p-10 flex flex-col h-full">
                        <h3 className="text-2xl font-bold mb-4">Besoin d'aide ?</h3>
                        <p className="text-white/80 font-medium mb-8 leading-relaxed">
                            Consultez vos documents, quittances et rapports directement depuis votre espace. Vous pouvez aussi contacter votre conseiller via la messagerie.
                        </p>
                        <div className="mt-auto">
                            <button className="bg-white text-primary font-bold px-8 py-4 rounded-2xl shadow-lg hover:scale-105 transition-transform">
                                Ouvrir la messagerie
                            </button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
