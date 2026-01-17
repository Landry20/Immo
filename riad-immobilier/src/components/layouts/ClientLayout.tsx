import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { User, Moon, Sun, Bell, Settings, LogOut, Smartphone, RefreshCcw } from "lucide-react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ClientSidebar } from "./ClientSidebar";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/PageLoader";
import { useTheme } from "next-themes";
import { useAuth } from "@/contexts/AuthContext";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PWAInstallBanner } from "../PWAInstallBanner";

export function ClientLayout() {
    const { logout, client } = useAuth();
    const { theme, setTheme } = useTheme();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 800);
        return () => clearTimeout(timer);
    }, []);

    if (isLoading) return <PageLoader />;

    return (
        <SidebarProvider>
            <div className="min-h-screen flex w-full bg-[#f8fafc] dark:bg-[#020617] transition-colors">
                <ClientSidebar />
                <div className="flex-1 flex flex-col min-w-0">
                    <header className="sticky top-0 z-30 flex h-14 md:h-20 items-center gap-3 md:gap-4 bg-white dark:bg-slate-900 px-4 md:px-8 border-b border-slate-200 dark:border-slate-800 transition-colors">
                        <SidebarTrigger className="hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors rounded-lg md:rounded-xl h-8 w-8 md:h-10 md:w-10" />

                        <div className="flex-1 min-w-0">
                            <h1 className="text-[13px] md:text-xl font-black text-slate-900 dark:text-white truncate">
                                <span className="hidden md:inline">Tableau de bord</span> <span className="text-primary capitalize">{client?.client_type}</span>
                            </h1>
                        </div>

                        <div className="flex items-center gap-2 md:gap-4">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                                className="rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 w-9 h-9 md:w-11 md:h-11 transition-all"
                            >
                                <Sun className="h-4 w-4 md:h-5 md:w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-amber-500" />
                                <Moon className="absolute h-4 w-4 md:h-5 md:w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-blue-400" />
                            </Button>

                            <Button
                                variant="outline"
                                className="hidden lg:flex rounded-2xl border-primary/20 text-primary font-black text-xs gap-2 hover:bg-primary/5 h-11 px-5"
                                onClick={() => {
                                    const event = new CustomEvent('pwa-prompt-request');
                                    window.dispatchEvent(event);
                                }}
                            >
                                <Smartphone className="w-4 h-4" />
                                INSTALLER L'APP
                            </Button>

                            <div className="hidden md:block w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1" />

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="rounded-xl md:rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 h-10 md:h-12 px-1.5 md:px-2 gap-2 md:gap-3 group transition-all">
                                        <div className="w-7 h-7 md:w-9 md:h-9 rounded-lg md:rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                            <User className="h-4 w-4 md:h-5 md:w-5" />
                                        </div>
                                        <div className="hidden md:block text-left mr-2 text-slate-900 dark:text-white">
                                            <p className="text-sm font-bold leading-none">{client?.nom_complet || "Client"}</p>
                                            <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-bold mt-1 tracking-wider">{client?.client_type}</p>
                                        </div>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-64 mt-2 rounded-[1.5rem] border-slate-100 dark:border-slate-800 shadow-2xl p-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl">
                                    <DropdownMenuLabel className="px-4 py-3 flex flex-col gap-1">
                                        <span className="text-sm font-bold text-slate-900 dark:text-white">Mon Compte Client</span>
                                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{client?.email}</span>
                                    </DropdownMenuLabel>
                                    <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
                                    <DropdownMenuItem className="rounded-xl py-3 px-4 focus:bg-primary/5 focus:text-primary cursor-pointer transition-colors text-slate-600 dark:text-slate-400">
                                        <User className="mr-3 h-4 w-4" />
                                        <span className="font-medium text-slate-900 dark:text-white">Profil Personnel</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem className="rounded-xl py-3 px-4 focus:bg-primary/5 focus:text-primary cursor-pointer transition-colors text-slate-600 dark:text-slate-400">
                                        <Settings className="mr-3 h-4 w-4" />
                                        <span className="font-medium text-slate-900 dark:text-white">Paramètres</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
                                    <DropdownMenuItem
                                        onClick={logout}
                                        className="text-destructive focus:bg-destructive/10 focus:text-destructive font-bold rounded-xl py-3 px-4 cursor-pointer transition-colors"
                                    >
                                        <LogOut className="mr-3 h-4 w-4" />
                                        Déconnexion
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </header>

                    <main className="flex-1 p-4 md:p-8 lg:p-12 overflow-auto bg-gradient-to-b from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-950/50 relative">
                        <PWAInstallBanner position="bottom" />
                        <div className="max-w-7xl mx-auto h-full">
                            <Outlet />
                        </div>
                    </main>
                </div>
            </div>
        </SidebarProvider>
    );
}
