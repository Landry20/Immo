import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";

export function PermissionsEnforcer() {
    const { user, userRole } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);

    useEffect(() => {
        // If no user or admin, no enforcement needed (admins have all access usually)
        if (!user || userRole === 'admin') {
            setOpen(false);
            return;
        }

        // List of protected paths (or check all paths against menu)
        // Simple logic: if path is in menu but not in permissions -> Block
        // We need a map of URL -> Permission Key or just check if URL starts with something allowed

        // Define public paths for authenticated users (dashboard, profile, etc)
        const publicPaths = ['/dashboard', '/profil', '/messages'];

        // Current base path (e.g. /logements)
        const currentPath = location.pathname;

        // Skip exact checks for dashboard/profile
        if (publicPaths.some(p => currentPath.startsWith(p))) {
            setOpen(false);
            return;
        }

        // Check against user permissions
        // Assumption: user.permissions contains paths like ['/logements', '/proprietaires']
        const hasPermission = user.permissions?.some(perm => currentPath.startsWith(perm));

        if (!hasPermission) {
            setOpen(true);
        } else {
            setOpen(false);
        }

    }, [location.pathname, user, userRole]);

    const handleRedirect = () => {
        setOpen(false);
        navigate("/dashboard");
    };

    return (
        <Dialog open={open} onOpenChange={(val) => { if (!val) handleRedirect() }}> {/* Force redirect on dismiss attempt */}
            <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-destructive">
                        <Lock className="h-5 w-5" />
                        Accès Refusé
                    </DialogTitle>
                    <DialogDescription>
                        Vous n'avez plus les autorisations nécessaires pour accéder à cette page.
                        Veuillez contacter l'administrateur si vous pensez qu'il s'agit d'une erreur.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex items-center justify-center p-4">
                    <p className="text-sm text-center text-muted-foreground">
                        Votre session a été mise à jour.
                    </p>
                </div>
                <DialogFooter>
                    <Button onClick={handleRedirect} variant="destructive" className="w-full">
                        Retourner au Dashboard
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
