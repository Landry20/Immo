import { LayoutDashboard, Home, FileText, MessageSquare, UserCircle, LogOut, Wallet } from "lucide-react";
import { NavLink } from "react-router-dom";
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

export function ClientSidebar() {
    const { state, isMobile, setOpenMobile } = useSidebar();
    const { client, logout } = useAuth(); // Supposons client disponible dans AuthContext
    const collapsed = state === "collapsed";

    const menuItems = [
        {
            title: "Tableau de Bord",
            url: "/client/dashboard",
            icon: LayoutDashboard,
        },
        {
            title: client?.client_type === 'proprietaire' ? "Mes Biens" : "Ma Location",
            url: client?.client_type === 'proprietaire' ? "/client/assets" : "/client/lease",
            icon: client?.client_type === 'proprietaire' ? Home : Wallet,
        },
        {
            title: "Documents & PDF",
            url: "/client/documents",
            icon: FileText,
        },
        {
            title: "Messagerie",
            url: "/client/messages",
            icon: MessageSquare,
        },
        {
            title: "Mon Profil",
            url: "/client/profile",
            icon: UserCircle,
        },
    ];

    const handleItemClick = () => {
        if (isMobile) {
            setOpenMobile(false);
        }
    };

    return (
        <Sidebar collapsible="icon" className="border-r border-slate-200 dark:border-slate-800 transition-colors">
            <div className="px-4 md:px-6 py-6 md:py-10 bg-slate-50 dark:bg-slate-900/50 shrink-0 relative overflow-hidden transition-colors">
                <div className="flex items-center gap-3 md:gap-4 relative z-10">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-primary rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg shrink-0">
                        <Home className="h-5 w-5 md:h-6 md:w-6 text-white" />
                    </div>
                    {!collapsed && (
                        <div className="min-w-0">
                            <h2 className="text-sm md:text-xl font-black text-slate-900 dark:text-white truncate tracking-tight">
                                {client?.immobiliere?.nom || "Gestion Immobilière"}
                            </h2>
                            <div className="flex items-center gap-1.5 mt-0.5 md:mt-1">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                <p className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                                    ESPACE {client?.client_type}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto pt-2 md:pt-4">
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarMenu>
                            {menuItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild tooltip={item.title}>
                                        <NavLink
                                            to={item.url}
                                            onClick={handleItemClick}
                                            className={({ isActive }) =>
                                                `flex items-center gap-3 rounded-xl md:rounded-2xl px-3 md:px-4 py-2.5 md:py-3 text-[13px] md:text-sm font-bold transition-all ${isActive
                                                    ? "bg-primary text-white shadow-lg shadow-primary/20"
                                                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                                                }`
                                            }
                                        >
                                            <item.icon className="h-4 w-4 md:h-5 md:w-5" />
                                            {!collapsed && <span>{item.title}</span>}
                                        </NavLink>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                </SidebarContent>
            </div>

            <div className="p-3 md:p-4 border-t border-slate-200 dark:border-slate-800">
                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 md:px-4 py-2.5 md:py-3 rounded-xl md:rounded-2xl text-[13px] md:text-sm font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all outline-none"
                >
                    <LogOut className="h-4 w-4 md:h-5 md:w-5" />
                    {!collapsed && <span>Déconnexion</span>}
                </button>
            </div>
        </Sidebar>
    );
}
