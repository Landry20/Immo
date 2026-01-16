import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/services/AuthService";
import { toast } from "sonner";
import { Loader2, Mail, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ForgotPasswordDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function ForgotPasswordDialog({ open, onOpenChange }: ForgotPasswordDialogProps) {
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await authApi.requestPasswordReset(email);
            setIsSuccess(true);
            toast.success("Demande envoyée avec succès");
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Une erreur est survenue");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(val) => {
            onOpenChange(val);
            if (!val) {
                setTimeout(() => {
                    setIsSuccess(false);
                    setEmail("");
                }, 300);
            }
        }}>
            <DialogContent className="sm:max-w-[450px] rounded-3xl overflow-hidden max-h-[85vh] overflow-y-auto border-none shadow-2xl p-0 bg-background/95 backdrop-blur-md">
                <div className="p-8 space-y-6">
                    <AnimatePresence mode="wait">
                        {!isSuccess ? (
                            <motion.div
                                key="form"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="space-y-6"
                            >
                                <DialogHeader>
                                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 mx-auto">
                                        <Mail className="h-7 w-7 text-primary" />
                                    </div>
                                    <DialogTitle className="text-2xl font-black text-center">Identifiants perdus ?</DialogTitle>
                                    <DialogDescription className="text-center font-medium">
                                        Entrez votre adresse email pour notifier votre administrateur.
                                        Celui-ci pourra réinitialiser vos accès.
                                    </DialogDescription>
                                </DialogHeader>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="space-y-3">
                                        <Label htmlFor="email-reset" className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">
                                            Adresse Email Professionnelle
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                id="email-reset"
                                                type="email"
                                                placeholder="votre@email.fr"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="rounded-2xl h-12 bg-muted/40 border-border/50 focus-visible:ring-primary pl-11"
                                                required
                                            />
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="w-full h-12 rounded-2xl font-bold gap-2 shadow-lg shadow-primary/20"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Envoyer la notification"}
                                    </Button>
                                </form>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="success"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center space-y-6 py-4"
                            >
                                <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto text-success">
                                    <CheckCircle2 className="h-10 w-10" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-2xl font-bold">Demande Envoyée !</h3>
                                    <p className="text-muted-foreground font-medium px-4">
                                        Votre administrateur a bien reçu votre demande.
                                        Vous recevrez un nouveau mot de passe par email une fois validé.
                                    </p>
                                </div>
                                <Button
                                    onClick={() => onOpenChange(false)}
                                    className="w-full h-12 rounded-2xl font-bold transition-all"
                                    variant="outline"
                                >
                                    Fermer la fenêtre
                                </Button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Background decorative elements */}
                <div className="absolute top-0 right-0 -z-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 -z-10 w-32 h-32 bg-accent/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
            </DialogContent>
        </Dialog>
    );
}
