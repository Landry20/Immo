import { Building2, Home, Users, FileText, CreditCard, Percent, LayoutDashboard, UserCircle, UsersRound, Shield, History, MessageSquare, Handshake, Key, Search, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useState, useEffect, useMemo } from "react";
import { geographyApi } from "@/services/GeographyService";
import { authApi } from "@/services/AuthService";
import type { Ville, Commune } from "@/services/GeographyService";
import { ChevronRight } from "lucide-react";
import { MENU_ITEMS } from "@/constants/menu";
import { Button } from "@/components/ui/button";

export function AppSidebar() {
  const { state } = useSidebar();
  const { userRole, user, refreshUser } = useAuth(); // Assuming refreshUser exists in context or we build it
  const location = useLocation();
  const collapsed = state === "collapsed";
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [villes, setVilles] = useState<Ville[]>([]);

  useEffect(() => {
    geographyApi.getVilles().then(setVilles).catch(() => { });
  }, []);

  const handleRefresh = async (e: React.MouseEvent) => {
    e.preventDefault();
    setIsRefreshing(true);
    const toastId = toast.loading("Actualisation du menu...");

    try {
      await refreshUser();
      toast.success("Menu mis à jour avec succès", { id: toastId });
    } catch (error) {
      toast.error("Impossible d'actualiser le menu", { id: toastId });
    } finally {
      setIsRefreshing(false);
      toast.dismiss(toastId); // Ensure loading toast is gone if not replaced
    }
  };

  const visibleMenuItems = useMemo(() => {
    if (!userRole) return [];

    return MENU_ITEMS.filter((item) => {
      // 1. Basic role check
      const hasRole = item.roles.includes(userRole);
      if (!hasRole) return false;

      // 2. Admin sees everything allowed by role
      if (userRole === "admin") return true;

      // 3. Employee:
      // Always show Dashboard and Profil
      if (item.url === "/dashboard" || item.url === "/profil") return true;

      // Check permissions
      // user.permissions should be an array of paths e.g. ['/proprietaires']
      return user?.permissions?.includes(item.url);
    });
  }, [userRole, user?.permissions]);

  const isRouteActive = (url: string, exact = false) => {
    if (exact) return location.pathname === url;
    return location.pathname.startsWith(url);
  };

  const isLocationActive = (villeNom?: string) => {
    const searchParams = new URLSearchParams(location.search);
    const villeParam = searchParams.get('ville');
    if (villeNom) return location.pathname === '/locations' && villeParam === villeNom;
    return location.pathname === '/locations';
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-card flex flex-col h-screen">
      {/* Header fixe */}
      <div className="px-4 py-6 bg-muted border-b border-border shrink-0">
        <div className="flex items-center gap-3 justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center overflow-hidden shrink-0">
              {user?.immobiliere?.logo ? (
                <img
                  src={user.immobiliere.logo}
                  alt="Logo Agence"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Building2 className="h-6 w-6 text-primary-foreground" />
              )}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <h2 className="text-sm font-black text-foreground uppercase tracking-wider truncate max-w-[150px]" title="Gestion Immobilière">
                  Gestion Immobilière
                </h2>
                <p className="text-xs text-muted-foreground truncate" title={user?.immobiliere?.nom}>
                  {user?.immobiliere?.nom || "Gestion immobilière"}
                </p>
              </div>
            )}
          </div>
          {!collapsed && userRole === 'employee' && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRefresh}
              disabled={isRefreshing}
              title="Actualiser le menu"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
            >
              <RefreshCcw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </Button>
          )}
        </div>
      </div>

      {/* Contenu scrollable */}
      <div className="flex-1 overflow-y-auto">
        <SidebarContent className="overflow-visible">
          <SidebarGroup>
            <SidebarGroupLabel className="text-muted-foreground px-3 py-2">Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleMenuItems.map((item) => {
                  const active = isRouteActive(item.url, item.url === "/dashboard");
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                        <NavLink
                          to={item.url}
                          end={item.url === "/dashboard"}
                          className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 outline-none hover:bg-muted ${active
                            ? "bg-primary/10 text-primary font-bold border-l-4 border-primary shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                          <item.icon className="h-5 w-5" />
                          {!collapsed && <span>{item.title}</span>}
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </div>
    </Sidebar>
  );
}
