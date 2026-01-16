import React, { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AlertTriangle, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

interface SendWarningDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (type: string) => void;
    agencyName: string;
}

export function SendWarningDialog({ isOpen, onClose, onConfirm, agencyName }: SendWarningDialogProps) {
    const [warningType, setWarningType] = useState("simple_alert");

    const messagePreview = warningType === "critical_breach"
        ? "URGENT : Non-conformité critique détectée. Sans action corrective immédiate, l'accès à votre instance et à celle de vos équipes sera suspendu sous 72 heures."
        : "AVERTISSEMENT : Ceci est un rappel concernant l'utilisation de vos services. Veuillez vérifier votre tableau de bord un message important.";

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px] bg-white dark:bg-[#0a0a0a] border-zinc-200 dark:border-white/10 p-0 overflow-hidden rounded-[2rem] max-h-[85vh] overflow-y-auto">
                <div className="p-6 space-y-6">
                    <DialogHeader>
                        <div className="mx-auto w-12 h-12 bg-amber-500/10 rounded-full flex items-center justify-center mb-4">
                            <AlertTriangle className="w-6 h-6 text-amber-500" />
                        </div>
                        <DialogTitle className="text-center text-xl font-black uppercase tracking-tight">
                            Envoyer un Avertissement
                        </DialogTitle>
                        <DialogDescription className="text-center font-medium">
                            Sélectionnez le niveau d'alerte pour <strong>{agencyName}</strong>.
                        </DialogDescription>
                    </DialogHeader>

                    <RadioGroup defaultValue="simple_alert" onValueChange={setWarningType} className="grid grid-cols-1 gap-4">
                        <div>
                            <RadioGroupItem value="simple_alert" id="simple" className="peer sr-only" />
                            <Label
                                htmlFor="simple"
                                className="flex flex-col items-center justify-between rounded-2xl border-2 border-zinc-100 dark:border-white/5 bg-white dark:bg-white/[0.02] p-4 hover:bg-zinc-50 dark:hover:bg-white/5 peer-data-[state=checked]:border-amber-500 [&:has([data-state=checked])]:border-amber-500 cursor-pointer transition-all"
                            >
                                <span className="font-black uppercase tracking-widest text-xs mb-1 text-amber-600 dark:text-amber-500">Alerte Simple</span>
                                <span className="text-center text-xs text-zinc-500 font-medium">Rappel de paiement ou notification standard.</span>
                            </Label>
                        </div>
                        <div>
                            <RadioGroupItem value="critical_breach" id="critical" className="peer sr-only" />
                            <Label
                                htmlFor="critical"
                                className="flex flex-col items-center justify-between rounded-2xl border-2 border-zinc-100 dark:border-white/5 bg-white dark:bg-white/[0.02] p-4 hover:bg-zinc-50 dark:hover:bg-white/5 peer-data-[state=checked]:border-rose-500 [&:has([data-state=checked])]:border-rose-500 cursor-pointer transition-all"
                            >
                                <span className="font-black uppercase tracking-widest text-xs mb-1 text-rose-600 dark:text-rose-500">Critique (Blocage 72h)</span>
                                <span className="text-center text-xs text-zinc-500 font-medium">Menace de suspension de service imminente.</span>
                            </Label>
                        </div>
                    </RadioGroup>

                    <div className={cn(
                        "p-4 rounded-xl text-xs font-medium border leading-relaxed",
                        warningType === "critical_breach"
                            ? "bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-300"
                            : "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-300"
                    )}>
                        <strong>Aperçu :</strong> {messagePreview}
                    </div>
                </div>

                <div className="bg-zinc-50 dark:bg-white/[0.02] p-6 flex items-center gap-3">
                    <Button variant="ghost" onClick={onClose} className="flex-1 rounded-xl font-bold">
                        Annuler
                    </Button>
                    <Button
                        onClick={() => onConfirm(warningType)}
                        className={cn(
                            "flex-1 rounded-xl font-bold text-white shadow-lg transition-all active:scale-95",
                            warningType === "critical_breach" ? "bg-rose-600 hover:bg-rose-700" : "bg-amber-500 hover:bg-amber-600"
                        )}
                    >
                        Envoyer {warningType === "critical_breach" ? "Alerte Critique" : "Notification"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
