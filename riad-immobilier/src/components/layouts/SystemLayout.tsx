import React from "react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { SystemSidebar } from "@/components/SystemSidebar";
import { Toaster } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Sun, Moon } from "lucide-react";

export function SystemLayout({ children }: { children: React.ReactNode }) {
    const { user, isLoading } = useAuth();
    const { theme, setTheme } = useTheme();

    if (isLoading) {
        return (
            <div className="h-screen flex items-center justify-center bg-[#09090b]">
                <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        );
    }

    // Protect the route: Only system admins (no immobiliere_id)
    if (!user || user.immobiliere_id !== null) {
        return <Navigate to="/system/login" replace />;
    }

    return (
        <SidebarProvider defaultOpen>
            <div className="flex min-h-screen w-full bg-white dark:bg-[#050505] text-zinc-900 dark:text-zinc-100 selection:bg-indigo-500/30 transition-colors duration-500">
                <div className="fixed inset-0 bg-[radial-gradient(circle_at_30%_30%,_rgba(79,70,229,0.02)_0%,_transparent_50%)] dark:bg-[radial-gradient(circle_at_30%_30%,_rgba(79,70,229,0.05)_0%,_transparent_50%)] pointer-events-none" />
                <div className="fixed inset-0 bg-[radial-gradient(circle_at_80%_80%,_rgba(79,70,229,0.01)_0%,_transparent_50%)] dark:bg-[radial-gradient(circle_at_80%_80%,_rgba(79,70,229,0.03)_0%,_transparent_50%)] pointer-events-none" />

                <SystemSidebar />

                <SidebarInset className="flex-1 flex flex-col bg-transparent relative z-0 overflow-x-hidden">
                    <header className="h-20 border-b border-indigo-500/20 dark:border-white/[0.05] flex items-center px-10 sticky top-0 z-50 bg-white/80 dark:bg-[#050505]/80 backdrop-blur-2xl transition-all">
                        <SidebarTrigger className="mr-6 text-black dark:text-zinc-500 hover:text-indigo-600 dark:hover:text-white transition-colors h-10 w-10" />

                        <div className="flex-1 flex items-center gap-4">
                            <div className="h-8 w-[2px] bg-indigo-500/50 rounded-full" />
                            <nav className="flex flex-col">
                                <span className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-900 dark:text-white italic">NestGuard Core</span>
                                <span className="text-[9px] font-bold text-black dark:text-zinc-500 uppercase tracking-widest mt-0.5">Segment: Administration Centrale</span>
                            </nav>
                        </div>

                        <div className="flex items-center gap-8">
                            {/* Stats Badge */}
                            <div className="hidden lg:flex flex-col items-end">
                                <div className="flex items-center gap-3">
                                    <div className="px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-[9px] font-black text-indigo-400 uppercase tracking-widest">
                                        Kernel Alpha-1
                                    </div>
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                                </div>
                                <span className="text-[8px] font-black text-zinc-600 uppercase tracking-[0.2em] mt-1 italic">Protocol Synchronized</span>
                            </div>

                            <div className="w-[1px] h-10 bg-white/5 hidden lg:block" />

                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                                className="h-12 w-12 rounded-2xl hover:bg-white/5 text-zinc-400 transition-all active:scale-90"
                            >
                                <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                                <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                            </Button>

                            <div className="group flex items-center gap-4 pl-8 border-l border-white/[0.08] cursor-pointer">
                                <div className="text-right hidden sm:block">
                                    <p className="text-[11px] font-black text-white leading-none uppercase tracking-tighter">Admin Principal</p>
                                    <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mt-1">Super User</p>
                                </div>
                                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 p-[1px] shadow-2xl shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-500">
                                    <div className="w-full h-full rounded-[15px] bg-[#050505] flex items-center justify-center overflow-hidden">
                                        <span className="text-xs font-black text-white">AS</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </header>

                    <main className="flex-1 p-6 lg:p-10">
                        <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                            {children}
                        </div>
                    </main>
                </SidebarInset>
            </div>
            <Toaster position="top-right" theme="dark" />
        </SidebarProvider>
    );
}
