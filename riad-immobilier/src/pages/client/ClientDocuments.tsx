import { useEffect, useState } from "react";
import { clientPortalApi } from "@/services/ClientPortalService";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Download, Search, Filter, Calendar, FileCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageLoader } from "@/components/PageLoader";
import { motion } from "framer-motion";

export default function ClientDocuments() {
    const { client } = useAuth();
    const [documents, setDocuments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        // Pour les documents, on utilise l'historique de rent ou de dashboard selon le type
        clientPortalApi.getDashboard().then(data => {
            if (client?.client_type === 'proprietaire') {
                setDocuments([
                    { id: 'cur', title: `Décompte - ${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`, date: new Date().toISOString(), type: 'DECOMPTE' }
                ]);
            } else {
                setDocuments(data.rent_history || []);
            }
        }).finally(() => setLoading(false));
    }, [client]);

    if (loading) return <PageLoader />;

    return (
        <div className="space-y-8 pb-10">
            <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6">
                <div>
                    <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white mb-1 md:mb-2">Mes Documents</h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-[11px] md:text-base">Accédez à vos quittances et rapports.</p>
                </div>
                <div className="flex items-center gap-2 md:gap-3">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 md:w-4 md:h-4 text-slate-400" />
                        <Input
                            placeholder="Rechercher..."
                            className="rounded-xl md:rounded-2xl pl-9 md:pl-10 h-10 md:h-12 bg-slate-50 border-none text-xs md:text-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {documents.length > 0 ? documents.map((doc, index) => (
                    <motion.div
                        key={doc.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                    >
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-xl hover:shadow-slate-200/50 transition-all group">
                            <div className="flex items-center gap-6">
                                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                    <FileText className="w-7 h-7" />
                                </div>
                                <div>
                                    <h4 className="text-lg font-black text-slate-900 dark:text-white">
                                        {client?.client_type === 'proprietaire' ? doc.title : `${doc.libelle_prestation || 'Quittance de loyer'}`}
                                    </h4>
                                    <div className="flex items-center gap-4 mt-1">
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-widest">
                                            <Calendar className="w-3 h-3" />
                                            {new Date(doc.date_entree || doc.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs font-black text-primary">
                                            <FileCheck className="w-3 h-3" />
                                            OFFICIEL
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button
                                    onClick={() => {
                                        const url = client?.client_type === 'proprietaire'
                                            ? `${import.meta.env.VITE_API_URL}/client-portal/decompte/current/pdf`
                                            : `${import.meta.env.VITE_API_URL}/client-portal/quittance/${doc.id}/pdf`;
                                        window.open(url, '_blank');
                                    }}
                                    className="rounded-2xl bg-slate-900 hover:bg-primary text-white font-bold h-12 px-6 transition-all"
                                >
                                    <Download className="w-4 h-4 mr-2" /> Télécharger (PDF)
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                )) : (
                    <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800">
                        <FileText className="w-20 h-20 text-slate-100 mx-auto mb-6" />
                        <h3 className="text-xl font-black text-slate-900 dark:text-white">Aucun document disponible</h3>
                        <p className="text-slate-500 font-medium">Vos documents officiels apparaîtront ici dès qu'ils seront édités par l'agence.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
