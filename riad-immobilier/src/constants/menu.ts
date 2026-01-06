import { Building2, Home, Users, FileText, CreditCard, Percent, LayoutDashboard, UserCircle, UsersRound, Shield, History, MessageSquare, Handshake, Key } from "lucide-react";

export const MENU_ITEMS = [
    { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, roles: ["admin", "employee"] },
    { title: "Propriétaires", url: "/proprietaires", icon: Building2, roles: ["admin", "employee"] },
    { title: "Logements", url: "/logements", icon: Home, roles: ["admin", "employee"] },
    { title: "Locataires", url: "/locataires", icon: Users, roles: ["admin", "employee"] },
    { title: "Locations", url: "/locations", icon: Key, roles: ["admin", "employee"] },
    { title: "Prestations", url: "/prestations", icon: Handshake, roles: ["admin", "employee"] },
    { title: "État des lieux", url: "/etat-des-lieux", icon: FileText, roles: ["admin", "employee"] },
    { title: "Commissions", url: "/commissions", icon: Percent, roles: ["admin", "employee"] },
    { title: "Personnel", url: "/personnel", icon: UsersRound, roles: ["admin"] },
    { title: "Historique", url: "/historique", icon: History, roles: ["admin"] },
    { title: "Profil", url: "/profil", icon: UserCircle, roles: ["admin", "employee"] },
];
