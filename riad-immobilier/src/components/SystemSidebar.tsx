import { LayoutDashboard, Building2, Users, ShieldCheck, CreditCard, Globe, Settings, LogOut, Smartphone, UserCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { NavLink, useLocation, Link } from "react-router-dom";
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
    useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const SYSTEM_MENU_ITEMS = [
    {
        title: "Tableau de Bord",
        url: "/system/dashboard",
        icon: LayoutDashboard,
    },
    {
        title: "Immobilières",
        url: "/system/immobilieres",
        icon: Building2,
    },
    {
        title: "Abonnements",
        url: "/system/subscriptions",
        icon: CreditCard,
    },
    {
        title: "Administrateurs",
        url: "/system/admins",
        icon: Users,
    },
    {
        title: "Sécurité",
        url: "/system/security",
        icon: ShieldCheck,
    },
    {
        title: "Villes & Localités",
        url: "/system/geography",
        icon: Globe,
    },
    {
        title: "Configuration",
        url: "/system/settings",
        icon: Settings,
    },
];

export function SystemSidebar() {
    const { state } = useSidebar();
    const location = useLocation();
    const { logout } = useAuth();
    const collapsed = state === "collapsed";
    const [showInstallButton, setShowInstallButton] = useState(false);

    useEffect(() => {
        const handler = () => setShowInstallButton(true);
        window.addEventListener('beforeinstallprompt', handler);
        // Also check if already captured
        if ((window as any).deferredPrompt) setShowInstallButton(true);
        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, []);

    const triggerInstall = () => {
        const event = new CustomEvent('pwa-prompt-request');
        window.dispatchEvent(event);
    };

    const isRouteActive = (url: string) => {
        return location.pathname.startsWith(url);
    };

    return (
        <Sidebar collapsible="icon" className="border-r border-zinc-200 dark:border-white/[0.05] bg-white dark:bg-[#050505] text-zinc-600 dark:text-zinc-400 flex flex-col h-screen overflow-hidden transition-colors duration-500">
            {/* Header */}
            <div className="px-4 py-8 border-b border-zinc-100 dark:border-white/[0.05] shrink-0 bg-gradient-to-b from-indigo-500/[0.02] to-transparent">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-zinc-50 dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-2xl flex items-center justify-center shadow-xl dark:shadow-2xl shadow-indigo-500/5 dark:shadow-indigo-500/10 overflow-hidden relative group cursor-pointer">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <img src="/logo-shield.png" alt="System Logo" className="w-9 h-9 object-contain relative z-10 drop-shadow-[0_0_8px_rgba(79,70,229,0.3)] dark:drop-shadow-[0_0_8px_rgba(79,70,229,0.5)]" />
                    </div>
                    {!collapsed && (
                        <div className="animate-in fade-in slide-in-from-left-2 duration-300">
                            <h2 className="text-lg font-black text-zinc-900 dark:text-white tracking-tight leading-none mb-1">NEST<span className="text-indigo-500">GUARD</span></h2>
                            <div className="flex items-center gap-1.5">
                                <div className="w-1 h-1 rounded-full bg-indigo-500 animate-pulse" />
                                <p className="text-[9px] uppercase font-black text-zinc-400 dark:text-zinc-500 tracking-[0.2em]">Core Protocol</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto py-6 px-3 custom-scrollbar">
                <SidebarContent>
                    <SidebarGroup>
                        {!collapsed && (
                            <SidebarGroupLabel className="text-zinc-400 dark:text-zinc-600 text-[9px] font-black uppercase tracking-[0.3em] px-4 mb-4">
                                Monitoring Interface
                            </SidebarGroupLabel>
                        )}
                        <SidebarGroupContent>
                            <SidebarMenu className="gap-1.5">
                                {SYSTEM_MENU_ITEMS.map((item) => {
                                    const active = isRouteActive(item.url);
                                    return (
                                        <SidebarMenuItem key={item.title}>
                                            <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                                                <NavLink
                                                    to={item.url}
                                                    className={cn(
                                                        "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all duration-300 relative overflow-hidden",
                                                        active
                                                            ? "bg-indigo-500/10 text-indigo-600 dark:text-white border border-indigo-500/20 shadow-[0_0_20px_rgba(79,70,229,0.05)] dark:shadow-[0_0_20px_rgba(79,70,229,0.1)]"
                                                            : "text-zinc-500 dark:text-zinc-500 hover:text-indigo-600 dark:hover:text-zinc-200 hover:bg-indigo-500/5 dark:hover:bg-white/[0.03] active:scale-[0.98]"
                                                    )}
                                                >
                                                    {active && (
                                                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-500 rounded-r-full shadow-[0_0_10px_rgba(79,70,229,0.8)]" />
                                                    )}
                                                    <item.icon className={cn("h-5 w-5 transition-transform duration-300 group-hover:scale-110", active ? "text-indigo-500 dark:text-indigo-400" : "text-zinc-400 dark:text-zinc-600 group-hover:text-indigo-500 dark:group-hover:text-zinc-300")} />
                                                    {!collapsed && <span className={cn("font-bold tracking-tight transition-colors", active ? "text-indigo-600 dark:text-white" : "text-zinc-500 group-hover:text-indigo-600 dark:group-hover:text-zinc-300")}>{item.title}</span>}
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

            {/* Footer / Logout */}
            <div className="p-4 border-t border-zinc-100 dark:border-white/[0.05] space-y-2 bg-gradient-to-t from-zinc-50 dark:from-black to-transparent">
                <Link
                    to="/system/profil"
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-zinc-500 hover:text-indigo-600 dark:hover:text-white transition-all rounded-xl hover:bg-indigo-500/5 dark:hover:bg-white/[0.03] active:scale-95"
                >
                    <UserCircle className="h-5 w-5" />
                    {!collapsed && <span className="tracking-tight">Paramètres Profil</span>}
                </Link>

                {showInstallButton && (
                    <button
                        onClick={triggerInstall}
                        className="w-full flex items-center gap-3 px-4 py-3 text-[10px] text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all rounded-xl hover:bg-indigo-500/5 font-black uppercase tracking-widest active:scale-95"
                    >
                        <Smartphone className="h-5 w-5" />
                        {!collapsed && <span>Terminal Mobile</span>}
                    </button>
                )}

                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-zinc-400 dark:text-zinc-600 hover:text-rose-500 transition-all rounded-xl hover:bg-rose-500/5 active:scale-95"
                >
                    <LogOut className="h-5 w-5" />
                    {!collapsed && <span className="tracking-tight">Déconnexion</span>}
                </button>
            </div>
        </Sidebar>
    );
}
