import { useState } from "react";
import { Eye, Mail, Phone, User, Home, MapPin, Calendar, Check, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/hooks/use-toast";
import { messagesApi } from "@/services/MessageService";
import type { Message } from "@/services/MessageService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function Commandes() {
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const queryClient = useQueryClient();

  // Récupérer tous les messages
  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages-commandes'],
    queryFn: () => messagesApi.getAll(),
    refetchInterval: 5000,
  });

  // Compter les messages non lus
  const { data: unreadData } = useQuery({
    queryKey: ['unread-count-commandes'],
    queryFn: () => messagesApi.getUnreadCount(),
    refetchInterval: 5000,
  });

  // Mutation pour marquer comme lu
  const markAsReadMutation = useMutation({
    mutationFn: (messageId: number) => messagesApi.markAsRead(messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages-commandes'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count-commandes'] });
      toast({
        title: "Message marqué comme lu",
      });
    },
  });

  const handleViewMessage = (message: Message) => {
    setSelectedMessage(message);
    setDetailsOpen(true);

    if (!message.is_read && message.sender_type === 'client') {
      markAsReadMutation.mutate(message.id);
    }
  };

  const handleMarkAsRead = (messageId: number) => {
    markAsReadMutation.mutate(messageId);
  };

  const filteredMessages = messages.filter((message) => {
    // Filtrer seulement les messages envoyés par des clients
    if (message.sender_type !== 'client') return false;

    const messageContent = message.message || '';
    const clientName = message.client?.nom_complet || '';
    const clientEmail = message.client?.email || '';

    const matchSearch =
      clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      clientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.logement?.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      messageContent.toLowerCase().includes(searchTerm.toLowerCase());

    const matchTab =
      activeTab === "all" ||
      (activeTab === "unread" && !message.is_read) ||
      (activeTab === "read" && message.is_read) ||
      (activeTab === "property" && message.logement_id) ||
      (activeTab === "service" && !message.logement_id);

    return matchSearch && matchTab;
  });

  const unreadCount = unreadData?.unread_count || 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Commandes & Messages</h1>
          <p className="text-muted-foreground mt-1">
            Gérez les demandes d'information des clients
          </p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          {unreadCount} non lu{unreadCount > 1 ? 's' : ''}
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <TabsList>
            <TabsTrigger value="all">Tous</TabsTrigger>
            <TabsTrigger value="unread">Non lus</TabsTrigger>
            <TabsTrigger value="read">Lus</TabsTrigger>
            <TabsTrigger value="property">Propriétés</TabsTrigger>
            <TabsTrigger value="service">Service client</TabsTrigger>
          </TabsList>

          <Input
            placeholder="Rechercher un message..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="sm:w-64"
          />
        </div>

        <TabsContent value={activeTab} className="space-y-4">
          {filteredMessages.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">Aucun message trouvé</p>
              </CardContent>
            </Card>
          ) : (
            filteredMessages.map((message) => (
              <Card key={message.id} className={!message.is_read ? "border-primary" : ""}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-lg">{message.client?.nom_complet || 'Client'}</CardTitle>
                        {!message.is_read && (
                          <Badge variant="default" className="text-xs">Nouveau</Badge>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {message.logement_id ? "Propriété" : "Service client"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(message.created_at), "PPp", { locale: fr })}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {!message.is_read && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleMarkAsRead(message.id)}
                          disabled={markAsReadMutation.isPending}
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Marquer comme lu
                        </Button>
                      )}
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleViewMessage(message)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Voir les détails
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {message.logement && (
                    <div className="mb-3 p-3 bg-muted rounded-md">
                      <p className="font-semibold text-sm text-foreground mb-1">
                        <Home className="h-4 w-4 inline mr-1" />
                        {message.logement.titre}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {message.logement.ville}
                      </p>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                        <span className="flex items-center gap-1">
                          <Mail className="h-4 w-4" />
                          {message.client?.email || '-'}
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="h-4 w-4" />
                          {message.client?.contact || '-'}
                        </span>
                      </div>
                      <p className="text-sm text-foreground line-clamp-2">
                        {message.message}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Message Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl">
          {selectedMessage && (
            <>
              <DialogHeader>
                <DialogTitle>Détails du message</DialogTitle>
                <DialogDescription>
                  Reçu le {format(new Date(selectedMessage.created_at), "PPp", { locale: fr })}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Informations du client
                  </h4>
                  <div className="grid gap-3 bg-muted p-4 rounded-md">
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Nom complet:</span>
                      <p className="text-foreground">{selectedMessage.client?.nom_complet || '-'}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Email:</span>
                      <p className="text-foreground">{selectedMessage.client?.email || '-'}</p>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">Contact:</span>
                      <p className="text-foreground">{selectedMessage.client?.contact || '-'}</p>
                    </div>
                  </div>
                </div>

                {selectedMessage.logement && (
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Home className="h-5 w-5" />
                      Propriété concernée
                    </h4>
                    <div className="grid gap-3 bg-muted p-4 rounded-md">
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Titre:</span>
                        <p className="text-foreground">{selectedMessage.logement.titre}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Ville:</span>
                        <p className="text-foreground">{selectedMessage.logement.ville}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">Prix:</span>
                        <p className="text-foreground">{selectedMessage.logement.prix.toLocaleString()} FCFA</p>
                      </div>
                    </div>
                  </div>
                )}

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    Message
                  </h4>
                  <div className="bg-muted p-4 rounded-md">
                    <p className="text-foreground whitespace-pre-wrap">{selectedMessage.message}</p>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
