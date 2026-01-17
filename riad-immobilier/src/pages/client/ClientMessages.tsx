import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Send, MessageSquare, User, Building2, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

export default function ClientMessages() {
    const [message, setMessage] = useState("");

    return (
        <div className="h-[calc(100vh-12rem)] flex flex-col gap-6">
            <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 shrink-0">
                <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white mb-1 md:mb-2">Messagerie</h2>
                <p className="text-slate-500 dark:text-slate-400 font-medium text-[11px] md:text-base">Contactez directement votre agence immobilière.</p>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-8 min-h-0">
                <div className="lg:col-span-1 space-y-6 overflow-y-auto pr-2">
                    <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none dark:bg-slate-800 rounded-[2.5rem] p-8 text-center bg-gradient-to-br from-primary to-accent text-white">
                        <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-6 backdrop-blur-xl">
                            <Building2 className="w-10 h-10 text-white" />
                        </div>
                        <h4 className="text-xl font-black mb-1">Votre Agence</h4>
                        <p className="text-white/80 text-sm font-medium mb-6">Support Client 24/7</p>
                        <div className="space-y-4">
                            <div className="bg-white/10 p-4 rounded-2xl flex items-center gap-4">
                                <Phone className="w-5 h-5" />
                                <span className="font-bold">+225 07 07 07 07</span>
                            </div>
                        </div>
                    </Card>

                    <Card className="border-none shadow-sm dark:bg-slate-900 rounded-[2rem] p-6">
                        <h5 className="font-black text-slate-900 dark:text-white mb-4 uppercase text-xs tracking-widest">Conseillers en ligne</h5>
                        <div className="space-y-4">
                            {[1, 2].map(i => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                                            <User className="w-5 h-5" />
                                        </div>
                                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-slate-900 dark:text-white text-sm truncate">Support Technique</p>
                                        <p className="text-[10px] text-slate-500 font-medium">Disponible</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>

                <div className="lg:col-span-3 flex flex-col bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 overflow-hidden shadow-2xl shadow-slate-200/50 dark:shadow-none">
                    <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
                        <div className="w-24 h-24 bg-primary/5 rounded-[2rem] flex items-center justify-center text-primary mb-8 animate-bounce">
                            <MessageSquare className="w-12 h-12" />
                        </div>
                        <h4 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Commencez une conversation</h4>
                        <p className="text-slate-500 font-medium max-w-sm mb-8 leading-relaxed">
                            Posez vos questions sur vos loyers, vos biens ou demandez une assistance technique. Nos experts vous répondent en moins d'une heure.
                        </p>
                    </div>

                    <div className="p-8 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-700">
                        <div className="flex gap-4">
                            <Input
                                placeholder="Écrivez votre message ici..."
                                className="rounded-[1.5rem] h-14 bg-white dark:bg-slate-900 border-none shadow-sm pl-6"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                            />
                            <Button className="rounded-[1.5rem] w-14 h-14 bg-primary shadow-xl shadow-primary/20 p-0 shrink-0">
                                <Send className="w-6 h-6" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
