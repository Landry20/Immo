import { useState, useEffect } from "react";
import { Bell, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/contexts/AuthContext";
import { echo } from "@/lib/echo";
import { toast } from "sonner";
import { MENU_ITEMS } from "@/constants/menu";
import { notificationsApi } from "@/services/NotificationService";

interface NotificationData {
    id: string;
    title: string;
    message: string;
    permissions?: string[];
    read: boolean;
    date: Date;
}

export function NotificationsDropdown() {
    const { user, updatePermissions } = useAuth();
    const [notifications, setNotifications] = useState<NotificationData[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [selectedNotification, setSelectedNotification] = useState<NotificationData | null>(null);
    const [detailsOpen, setDetailsOpen] = useState(false);

    useEffect(() => {
        if (!user) return;

        // Fetch existing notifications
        const fetchNotifications = async () => {
            try {
                const data = await notificationsApi.getAll();
                const mapped: NotificationData[] = data.notifications.map(n => ({
                    id: n.id,
                    title: n.title,
                    message: n.message,
                    permissions: n.permissions,
                    read: n.read,
                    date: new Date(n.date),
                }));
                // Combine with potentially existing real-time notifications (deduplicate by ID if needed)
                setNotifications(mapped);
                setUnreadCount(data.unread_count);
            } catch (error) {
                console.error("Failed to fetch notifications", error);
            }
        };
        fetchNotifications();

        // Listen to private channel for the user
        const channel = echo.private(`App.Models.User.${user.id}`);

        channel.notification((notification: any) => {
            const newNotif: NotificationData = {
                id: notification.id || Date.now().toString(),
                title: notification.title,
                message: notification.message,
                permissions: notification.permissions,
                read: false,
                date: new Date(),
            };

            setNotifications(prev => [newNotif, ...prev]);
            setUnreadCount(prev => prev + 1);

            if (notification.permissions) {
                updatePermissions(notification.permissions);
            }

            toast(notification.title, {
                description: notification.message,
                action: {
                    label: "Voir",
                    onClick: () => handleNotificationClick(newNotif),
                },
            });
        });

        return () => {
            channel.stopListening('.Illuminate\\Notifications\\Events\\BroadcastNotificationCreated');
            echo.leave(`App.Models.User.${user.id}`);
        };
    }, [user]);

    const handleNotificationClick = (notif: NotificationData) => {
        setSelectedNotification(notif);
        setDetailsOpen(true);

        if (!notif.read) {
            markAsRead(notif.id);
        }
    };

    const markAsRead = async (id: string) => {
        try {
            await notificationsApi.markAsRead(id);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error("Failed to mark as read", error);
        }
    };

    const getMenuTitles = (urls: string[] | undefined) => {
        if (!urls) return [];
        return urls.map(url => {
            const item = MENU_ITEMS.find(i => i.url === url);
            return item ? item.title : url;
        });
    };

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-xl hover:bg-muted relative overflow-visible">
                        <Bell className="h-5 w-5" />
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground border-2 border-background animate-pulse shadow-sm">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                        )}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 mt-2 rounded-2xl border-border/50 shadow-xl p-0 bg-card/95 backdrop-blur-xl">
                    <DropdownMenuLabel className="px-4 py-3 text-sm font-bold flex justify-between items-center bg-muted/50">
                        <span>Notifications</span>
                        {unreadCount > 0 && (
                            <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">
                                {unreadCount} nouvelle(s)
                            </span>
                        )}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="m-0" />
                    <ScrollArea className="h-[300px]">
                        {notifications.length === 0 ? (
                            <div className="p-8 text-center text-muted-foreground text-sm">
                                Aucune notification
                            </div>
                        ) : (
                            <div className="py-1">
                                {notifications.map((notif) => (
                                    <DropdownMenuItem
                                        key={notif.id}
                                        className={`px-4 py-3 cursor-pointer focus:bg-muted/50 ${!notif.read ? 'bg-primary/5' : ''}`}
                                        onClick={() => handleNotificationClick(notif)}
                                    >
                                        <div className="flex flex-col gap-1 w-full">
                                            <div className="flex justify-between items-start">
                                                <span className={`text-sm font-medium ${!notif.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                                                    {notif.title}
                                                </span>
                                                <span className="text-[10px] text-muted-foreground">
                                                    {notif.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground line-clamp-2">
                                                {notif.message}
                                            </p>
                                        </div>
                                    </DropdownMenuItem>
                                ))}
                            </div>
                        )}
                    </ScrollArea>
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{selectedNotification?.title}</DialogTitle>
                        <DialogDescription>
                            {selectedNotification?.date.toLocaleString()}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-4 space-y-4">
                        <p className="text-sm">{selectedNotification?.message}</p>

                        {selectedNotification?.permissions && selectedNotification.permissions.length > 0 && (
                            <div className="bg-muted p-4 rounded-lg space-y-2">
                                <h4 className="font-medium text-sm flex items-center gap-2">
                                    <Check className="h-4 w-4 text-green-500" />
                                    Accès autorisés :
                                </h4>
                                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                                    {getMenuTitles(selectedNotification.permissions).map((title, idx) => (
                                        <li key={idx}>{title}</li>
                                    ))}
                                </ul>
                                <div className="mt-4 pt-2 border-t border-border/50 text-xs text-muted-foreground">
                                    <p>Veuillez actualiser votre menu pour voir les changements.</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <DialogFooter>
                        <Button onClick={() => setDetailsOpen(false)}>Fermer</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
