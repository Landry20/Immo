import { useEffect, useState } from "react";
import { clientPortalApi } from "@/services/ClientPortalService";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Home, MapPin, CheckCircle2, Clock } from "lucide-react";
import { PageLoader } from "@/components/PageLoader";
import { motion } from "framer-motion";

export default function OwnerAssets() {
    const [assets, setAssets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        clientPortalApi.getOwnerAssets().then(setAssets).finally(() => setLoading(false));
    }, []);

    if (loading) return <PageLoader />;

    return (
        <div className="space-y-8 pb-10">
            <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800">
                <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white mb-1 md:mb-2">Mes Biens</h2>
                <p className="text-slate-500 dark:text-slate-400 font-medium text-[11px] md:text-base">Liste complète de votre patrimoine en gestion.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {assets.map((asset, index) => (
                    <motion.div
                        key={asset.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-800 rounded-[2rem] overflow-hidden group">
                            <div className="aspect-video bg-slate-100 dark:bg-slate-900 relative">
                                {asset.photo ? (
                                    <img src={`${import.meta.env.VITE_API_URL}/storage/${asset.photo}`} alt={asset.titre} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <Home className="w-12 h-12 text-slate-300" />
                                    </div>
                                )}
                                <div className={`absolute top-4 right-4 px-4 py-2 rounded-xl text-xs font-black border ${asset.statut === 'libre' ? 'bg-emerald-100 text-emerald-600 border-emerald-200' : 'bg-amber-100 text-amber-600 border-amber-200'}`}>
                                    {asset.statut.toUpperCase()}
                                </div>
                            </div>
                            <CardContent className="p-6">
                                <h4 className="text-xl font-black text-slate-900 dark:text-white mb-2 truncate">{asset.titre}</h4>
                                <div className="space-y-2 mb-4">
                                    <div className="flex items-center gap-2 text-slate-500 text-sm">
                                        <MapPin className="w-4 h-4 text-primary" />
                                        <span>{asset.ville?.nom}, {asset.commune?.nom}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-500 text-sm">
                                        <Building2 className="w-4 h-4 text-primary" />
                                        <span>{asset.type_logement || 'Appartement'}</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-700">
                                    <span className="text-lg font-black text-primary">{asset.prix.toLocaleString()} FCFA</span>
                                    <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                                        {asset.statut === 'occupé' ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Clock className="w-4 h-4 text-amber-500" />}
                                        {asset.statut === 'occupé' ? 'Génère un revenu' : 'En attente'}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
