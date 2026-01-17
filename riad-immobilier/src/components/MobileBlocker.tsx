import React from "react";
import { Smartphone } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLocation } from "react-router-dom";

export function MobileBlocker({ children }: { children: React.ReactNode }) {
  // Use a custom check for small screens (< 640px) to differentiate phones from tablets
  const [isSmallScreen, setIsSmallScreen] = React.useState(false);

  const location = useLocation();

  React.useEffect(() => {
    const checkScreen = () => {
      setIsSmallScreen(window.innerWidth < 640);
    };

    checkScreen();
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, []);

  // Allow mobile access only for public pages and client portal
  const isAllowedPath =
    location.pathname === "/" ||
    location.pathname === "/visiteurs" ||
    location.pathname.startsWith("/client");

  // Autoriser l'accès mobile si l'application est déjà lancée en mode installé (PWA)
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;

  if (isSmallScreen && !isAllowedPath && !isStandalone) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-md text-center space-y-6">
          <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
            <Smartphone className="h-10 w-10 text-destructive" />
          </div>
          <h1 className="text-3xl font-bold text-foreground">
            Accès mobile non autorisé
          </h1>
          <p className="text-lg text-muted-foreground">
            ImmoGest n'est pas disponible sur les appareils mobiles (smartphones).
            Veuillez utiliser une tablette ou un ordinateur de bureau pour accéder à l'application.
          </p>
          <div className="pt-4 text-sm text-muted-foreground">
            <p>Appareils supportés :</p>
            <p className="font-medium">• Ordinateurs de bureau</p>
            <p className="font-medium">• Tablettes</p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
