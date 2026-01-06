import { useState, useEffect } from "react";
import { MessageSquare, Send, Check, CheckCheck, Building2, User, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { messagesApi, Message } from "@/lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function Messages() {
  const [selectedClient, setSelectedClient] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Récupérer tous les messages
  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['messages', selectedClient],
    queryFn: () => messagesApi.getAll(selectedClient ? { client_id: selectedClient } : undefined),
    refetchInterval: 5000, // Rafraîchir toutes les 5 secondes
  });

  // Compter les messages non lus
  const { data: unreadData } = useQuery({
    queryKey: ['unread-count'],
    queryFn: () => messagesApi.getUnreadCount(),
    refetchInterval: 5000,
  });

  // Mutation pour répondre
  const replyMutation = useMutation({
    mutationFn: ({ messageId, message }: { messageId: number; message: string }) =>
      messagesApi.reply(messageId, message),
    onSuccess: () => {
      setReplyText("");
      setSelectedMessage(null);
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
      toast({
        title: "Réponse envoyée",
        description: "Votre message a été envoyé au client.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: error.response?.data?.message || "Impossible d'envoyer le message",
        variant: "destructive",
      });
    },
  });

  // Mutation pour marquer comme lu
  const markAsReadMutation = useMutation({
    mutationFn: (messageId: number) => messagesApi.markAsRead(messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
    },
  });

  // Grouper les messages par client
  const messagesByClient = messages.reduce((acc, msg) => {
    if (!msg.client_id) return acc;
    if (!acc[msg.client_id]) {
      acc[msg.client_id] = {
        client: msg.client,
        messages: [],
        unreadCount: 0,
      };
    }
    acc[msg.client_id].messages.push(msg);
    if (!msg.is_read && msg.sender_type === 'client') {
      acc[msg.client_id].unreadCount++;
    }
    return acc;
  }, {} as Record<number, { client: any; messages: Message[]; unreadCount: number }>);

  const clients = Object.values(messagesByClient);

  // Trier les messages par date
  const sortedMessages = selectedClient
    ? messagesByClient[selectedClient]?.messages.sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      ) || []
    : [];

  const handleReply = () => {
    if (!selectedMessage || !replyText.trim()) return;
    replyMutation.mutate({ messageId: selectedMessage.id, message: replyText });
  };

  const handleSelectMessage = (message: Message) => {
    setSelectedMessage(message);
    if (!message.is_read && message.sender_type === 'client') {
      markAsReadMutation.mutate(message.id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-muted-foreground">Chargement des messages...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Messages Clients</h1>
        <p className="text-muted-foreground mt-1">
          Gérez les conversations avec vos clients
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Liste des clients */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Conversations</span>
              {unreadData && unreadData.unread_count > 0 && (
                <Badge variant="destructive">{unreadData.unread_count}</Badge>
              )}
            </CardTitle>
            <CardDescription>
              {clients.length} conversation{clients.length > 1 ? 's' : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              <div className="space-y-2">
                {clients.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    Aucune conversation
                  </div>
                ) : (
                  clients.map(({ client, messages, unreadCount }) => (
                    <div
                      key={client.id}
                      onClick={() => setSelectedClient(client.id)}
                      className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                        selectedClient === client.id
                          ? 'bg-primary/10 border-primary'
                          : 'hover:bg-muted'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{client.nom_complet}</span>
                            {unreadCount > 0 && (
                              <Badge variant="destructive" className="ml-auto">
                                {unreadCount}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {client.email}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {messages.length} message{messages.length > 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Messages de la conversation */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              {selectedClient
                ? messagesByClient[selectedClient]?.client?.nom_complet || "Messages"
                : "Sélectionnez une conversation"}
            </CardTitle>
            <CardDescription>
              {selectedClient
                ? messagesByClient[selectedClient]?.client?.email
                : "Choisissez un client dans la liste"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedClient ? (
              <div className="flex flex-col h-[600px]">
                <ScrollArea className="flex-1 mb-4">
                  <div className="space-y-4">
                    {sortedMessages.map((message) => (
                      <div
                        key={message.id}
                        onClick={() => handleSelectMessage(message)}
                        className={`p-4 rounded-lg border ${
                          message.sender_type === 'client'
                            ? 'bg-muted ml-8'
                            : 'bg-primary/10 mr-8'
                        } ${
                          selectedMessage?.id === message.id
                            ? 'ring-2 ring-primary'
                            : ''
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {message.sender_type === 'client' ? (
                              <User className="h-4 w-4" />
                            ) : (
                              <MessageSquare className="h-4 w-4" />
                            )}
                            <span className="font-medium text-sm">
                              {message.sender_type === 'client'
                                ? message.client?.nom_complet
                                : message.user?.nom_complet || 'Vous'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {message.logement && (
                              <Badge variant="outline" className="text-xs">
                                <Building2 className="h-3 w-3 mr-1" />
                                {message.logement.titre}
                              </Badge>
                            )}
                            {message.is_read ? (
                              <CheckCheck className="h-4 w-4 text-primary" />
                            ) : (
                              <Check className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                        </div>
                        <p className="text-sm">{message.message}</p>
                        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {format(new Date(message.created_at), "PPp", { locale: fr })}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                {selectedMessage && selectedMessage.sender_type === 'client' && (
                  <>
                    <Separator className="my-4" />
                    <div className="space-y-2">
                      <div className="text-sm font-medium">
                        Répondre à: {selectedMessage.client?.nom_complet}
                        {selectedMessage.logement && (
                          <span className="text-muted-foreground ml-2">
                            - {selectedMessage.logement.titre}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Tapez votre réponse..."
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleReply();
                            }
                          }}
                        />
                        <Button
                          onClick={handleReply}
                          disabled={!replyText.trim() || replyMutation.isPending}
                        >
                          <Send className="h-4 w-4 mr-2" />
                          Envoyer
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-[600px] text-muted-foreground">
                <div className="text-center">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Sélectionnez une conversation pour commencer</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

