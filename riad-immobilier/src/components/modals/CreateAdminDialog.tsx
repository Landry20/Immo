import React, { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Users, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface CreateAdminDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (email: string) => Promise<void>;
    agencyName: string;
    defaultEmail?: string;
}

export function CreateAdminDialog({ isOpen, onClose, onConfirm, agencyName, defaultEmail }: CreateAdminDialogProps) {
    const [email, setEmail] = useState(defaultEmail || "");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) {
            toast.error("L'email est requis.");
            return;
        }

        setLoading(true);
        try {
            await onConfirm(email);
            onClose();
        } catch (error) {
            // Error handling is likely done in parent
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[450px] bg-white dark:bg-[#0a0a0a] border-zinc-200 dark:border-white/10 p-0 overflow-hidden rounded-[2rem] max-h-[85vh] overflow-y-auto">
                <form onSubmit={handleSubmit}>
                    <div className="p-8 space-y-6">
                        <DialogHeader>
                            <div className="mx-auto w-12 h-12 bg-indigo-500/10 rounded-full flex items-center justify-center mb-4 border border-indigo-500/20">
                                <Users className="w-6 h-6 text-indigo-500" />
                            </div>
                            <DialogTitle className="text-center text-xl font-black uppercase tracking-tight">
                                Créer un Accès Admin
                            </DialogTitle>
                            <DialogDescription className="text-center font-medium">
                                Configurez l'administrateur principal pour <strong>{agencyName}</strong>.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-xs font-black uppercase tracking-wider text-zinc-500 ml-1">Email Professionnel</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="admin@agence.com"
                                    className="h-14 bg-zinc-50 dark:bg-white/5 border-zinc-200 dark:border-white/10 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 font-bold"
                                    autoFocus
                                />
                                <p className="text-[10px] text-zinc-400 font-medium px-1">
                                    Les identifiants de connexion seront générés et envoyés automatiquement à cette adresse.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-zinc-50 dark:bg-white/[0.02] p-6 flex items-center gap-3 border-t border-zinc-100 dark:border-white/5">
                        <Button type="button" variant="ghost" onClick={onClose} className="flex-1 h-12 rounded-xl font-bold">
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="flex-1 h-12 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/20"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Générer l'Accès"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
