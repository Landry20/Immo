import { useEffect } from 'react';
import { echo } from '@/lib/echo';
import { useToast } from '@/hooks/use-toast';

export const WebStreamer = () => {
    const { toast } = useToast();

    useEffect(() => {
        // Global notifications channel
        const channel = echo.channel('notifications');

        channel.listen('AppNotification', (e: any) => {
            console.log('Notification received:', e);
            toast({
                title: e.title || "Notification",
                description: e.message || "Vous avez une nouvelle mise à jour.",
            });
        });

        // Charts update channel (Preparation)
        const chartChannel = echo.channel('stats');
        chartChannel.listen('StatsUpdated', (e: any) => {
            // This would trigger a state update in a global store like Zustand or Redux
            console.log('Stats updated:', e);
            // window.dispatchEvent(new CustomEvent('stats-updated', { detail: e }));
        });

        return () => {
            echo.leaveChannel('notifications');
            echo.leaveChannel('stats');
        };
    }, [toast]);

    return null; // Invisible component
};
