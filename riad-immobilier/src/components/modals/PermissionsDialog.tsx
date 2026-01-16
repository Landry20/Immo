import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { MENU_ITEMS } from "@/constants/menu";
import { personnelApi } from "@/services/PersonnelService";
import type { User } from "@/services/PersonnelService";
import { Loader2, Shield } from "lucide-react";
import { toast } from "sonner";

interface PermissionsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    user: User | null;
    onSuccess: () => void;
}

export function PermissionsDialog({ open, onOpenChange, user, onSuccess }: PermissionsDialogProps) {
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (user && user.permissions) {
            setSelectedPermissions(user.permissions);
        } else {
            // Default permissions usually include dashboard and profil
            setSelectedPermissions(['/dashboard', '/profil']);
        }
    }, [user]);

    const handleToggle = (url: string) => {
        setSelectedPermissions(prev => {
            if (prev.includes(url)) {
                return prev.filter(p => p !== url);
            } else {
                return [...prev, url];
            }
        });
    };

    const handleSave = async () => {
        if (!user) return;
        setIsSubmitting(true);
        try {
            await personnelApi.updatePermissions(user.id, selectedPermissions);
            toast.success("Permissions mises à jour avec succès");
            onSuccess();
            onOpenChange(false);
        } catch (error) {
            console.error(error);
            toast.error("Erreur lors de la mise à jour des permissions");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Filter out items that are always allowed or not relevant for permissions toggling if needed
    // For now, allow toggling all except maybe Dashboard/Profil if they are mandatory?
    // Let's assume Dashboard and Profil are mandatory for employees.
    const toggleableItems = MENU_ITEMS.filter(item =>
        item.url !== '/dashboard' && item.url !== '/profil' && item.roles.includes('employee')
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Gérer les permissions</DialogTitle>
                    <p className="text-sm text-muted-foreground">
                        Cochez les menus auxquels {user?.nom_complet} peut accéder.
                    </p>
                </DialogHeader>

                <div className="py-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        {toggleableItems.map((item) => (
                            <div key={item.url} className="flex items-start space-x-2">
                                <Checkbox
                                    id={`perm-${item.url}`}
                                    checked={selectedPermissions.includes(item.url)}
                                    onCheckedChange={() => handleToggle(item.url)}
                                />
                                <div className="grid gap-1.5 leading-none">
                                    <Label
                                        htmlFor={`perm-${item.url}`}
                                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                    >
                                        {item.title}
                                    </Label>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                        Annuler
                    </Button>
                    <Button onClick={handleSave} disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Shield className="mr-2 h-4 w-4" />}
                        Enregistrer
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
