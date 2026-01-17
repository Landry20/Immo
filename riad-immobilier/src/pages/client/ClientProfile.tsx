import { motion } from "framer-motion";
import { User, Mail, Phone, Shield, Building2, AlertCircle, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ClientProfile = () => {
    const { client } = useAuth();

    return (
        <div className="space-y-8 pb-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-2"
            >
                <h2 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                    Mon <span className="text-primary text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Profil Client</span>
                </h2>
                <p className="text-slate-500 font-medium">Consultez vos informations personnelles enregistrées par votre agence.</p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Information Card */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="lg:col-span-2"
                >
                    <Card className="border-none shadow-2xl shadow-slate-200/50 dark:shadow-none bg-white/70 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem] overflow-hidden">
                        <CardHeader className="p-8 pb-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-2xl font-black">Informations Générales</CardTitle>
                                <div className="px-4 py-2 bg-primary/10 text-primary text-xs font-black rounded-xl uppercase tracking-widest border border-primary/10">
                                    {client?.client_type}
                                </div>
                            </div>
                            <CardDescription className="text-slate-500 font-medium pt-2">
                                Ces informations sont synchronisées avec le registre de l'agence immobilière.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 pt-4 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">Nom Complet</Label>
                                    <div className="relative group">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                        <Input
                                            value={client?.nom_complet}
                                            readOnly
                                            className="h-14 pl-12 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 focus:ring-primary/20 cursor-default font-medium"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">Adresse E-mail</Label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <Input
                                            value={client?.email}
                                            readOnly
                                            className="h-14 pl-12 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 cursor-default font-medium"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">Contact Téléphonique</Label>
                                    <div className="relative group">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <Input
                                            value={client?.contact}
                                            readOnly
                                            className="h-14 pl-12 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 cursor-default font-medium"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-bold uppercase tracking-widest text-slate-400">Identifiant Client</Label>
                                    <div className="relative group">
                                        <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <Input
                                            value={`CL-${client?.id?.toString().padStart(5, '0')}`}
                                            readOnly
                                            className="h-14 pl-12 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 cursor-default font-mono font-bold text-primary"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 p-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/30 rounded-[2rem] flex gap-4">
                                <AlertCircle className="w-6 h-6 text-amber-500 shrink-0 mt-1" />
                                <div>
                                    <p className="text-sm font-black text-amber-900 dark:text-amber-200">Information Importante</p>
                                    <p className="text-xs text-amber-700 dark:text-amber-300 font-medium leading-relaxed mt-1">
                                        Pour des raisons de sécurité et de conformité contractuelle, vous ne pouvez pas modifier ces informations directement.
                                        Si vous constatez une erreur, veuillez contacter votre agence immobilière pour demander une mise à jour.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Sidebar Cards */}
                <div className="space-y-6">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none bg-gradient-to-br from-primary to-accent text-white rounded-[2.5rem] overflow-hidden">
                            <CardContent className="p-8">
                                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-md">
                                    <Building2 className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-xl font-black mb-2">Besoin d'aide ?</h3>
                                <p className="text-white/80 text-sm font-medium leading-relaxed">
                                    Une question sur votre compte ? Nos agents sont à votre disposition pour vous accompagner.
                                </p>
                                <Button className="w-full mt-6 bg-white text-primary hover:bg-white/90 rounded-2xl font-black h-12 shadow-lg">
                                    Contacter l'Agence
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none bg-white/70 dark:bg-slate-900/50 backdrop-blur-xl rounded-[2.5rem]">
                            <CardHeader className="p-8 pb-2">
                                <CardTitle className="text-lg font-black text-destructive">Zone de Danger</CardTitle>
                            </CardHeader>
                            <CardContent className="p-8 pt-0">
                                <p className="text-slate-500 text-xs font-medium mb-6">
                                    La suppression de votre accès au portail est une action irréversible.
                                </p>
                                <Button variant="destructive" className="w-full rounded-2xl font-black h-12 gap-2">
                                    <Trash2 className="w-4 h-4" /> Désactiver mon compte
                                </Button>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default ClientProfile;
