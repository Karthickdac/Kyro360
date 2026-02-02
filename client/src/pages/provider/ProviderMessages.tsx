import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  MessageCircle, 
  Send, 
  Loader2,
  User,
  ChevronLeft,
  AlertCircle
} from "lucide-react";
import type { Conversation, Message, User as UserType } from "@shared/schema";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ConversationWithDetails extends Conversation {
  lastMessage?: string;
  unreadCount: number;
  customerName?: string;
  providerName?: string;
}

interface MessageWithSender extends Message {
  senderName: string;
}

export default function ProviderMessages() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const [chatMessage, setChatMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations, isLoading: conversationsLoading, error: conversationsError } = useQuery<ConversationWithDetails[]>({
    queryKey: ["/api/conversations"],
    refetchInterval: 10000,
    retry: (failureCount, error: any) => {
      if (error?.subscriptionRequired) return false;
      return failureCount < 3;
    },
  });

  const subscriptionRequired = (conversationsError as any)?.data?.subscriptionRequired || (conversationsError as any)?.subscriptionRequired;

  const { data: chatMessages, isLoading: messagesLoading, refetch: refetchMessages } = useQuery<MessageWithSender[]>({
    queryKey: [`/api/conversations/${selectedConversation}/messages`],
    enabled: !!selectedConversation,
    refetchInterval: selectedConversation ? 3000 : false,
  });

  const { data: customerDetails } = useQuery<UserType>({
    queryKey: [`/api/users/${conversations?.find(c => c.id === selectedConversation)?.customerId}`],
    enabled: false,
  });

  useEffect(() => {
    if (messagesEndRef.current && chatMessages) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages]);

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest("POST", `/api/conversations/${selectedConversation}/messages`, {
        content,
      });
      return res.json();
    },
    onSuccess: () => {
      setChatMessage("");
      refetchMessages();
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
    onError: () => {
      toast({ title: "Failed to send message", variant: "destructive" });
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    sendMessageMutation.mutate(chatMessage.trim());
  };

  const selectedConv = conversations?.find(c => c.id === selectedConversation);

  if (subscriptionRequired) {
    return (
      <AppShell>
        <div className="space-y-6">
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Messages</h1>
            <p className="text-muted-foreground">Communicate with your customers</p>
          </div>
          <Alert variant="destructive" data-testid="alert-subscription-required-messages">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Subscription Required</AlertTitle>
            <AlertDescription>
              You need an active subscription to access messages. Please contact admin to activate your subscription.
            </AlertDescription>
          </Alert>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">Messages</h1>
          <p className="text-muted-foreground">Communicate with your customers</p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="md:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                Conversations
              </CardTitle>
            </CardHeader>
            <CardContent className="p-2">
              {conversationsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : conversations && conversations.length > 0 ? (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-1">
                    {conversations.map((conv) => (
                      <button
                        key={conv.id}
                        onClick={() => setSelectedConversation(conv.id)}
                        className={`w-full text-left p-3 rounded-md transition-colors ${
                          selectedConversation === conv.id
                            ? "bg-primary text-primary-foreground"
                            : "hover-elevate"
                        }`}
                        data-testid={`conversation-${conv.id}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <User className="w-4 h-4 shrink-0" />
                            <span className="font-medium truncate">
                              {conv.customerName}
                            </span>
                          </div>
                          {conv.unreadCount > 0 && (
                            <span className="bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full shrink-0">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                        {conv.lastMessage && (
                          <p className={`text-sm truncate mt-1 ${
                            selectedConversation === conv.id
                              ? "text-primary-foreground/70"
                              : "text-muted-foreground"
                          }`}>
                            {conv.lastMessage}
                          </p>
                        )}
                      </button>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No conversations yet</p>
                  <p className="text-sm">Customers will appear here when they message you</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader className="pb-2 border-b">
              {selectedConversation ? (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    onClick={() => setSelectedConversation(null)}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <User className="w-5 h-5" />
                  <CardTitle className="text-lg">{selectedConv?.customerName}</CardTitle>
                </div>
              ) : (
                <CardTitle className="text-lg text-muted-foreground">
                  Select a conversation
                </CardTitle>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {selectedConversation ? (
                <div className="flex flex-col h-[450px]">
                  <ScrollArea className="flex-1 p-4">
                    {messagesLoading ? (
                      <div className="flex items-center justify-center h-full">
                        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                      </div>
                    ) : chatMessages && chatMessages.length > 0 ? (
                      <div className="space-y-3">
                        {chatMessages.map((msg) => {
                          const isMe = msg.senderId === user?.id;
                          return (
                            <div
                              key={msg.id}
                              className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                            >
                              <div
                                className={`max-w-[80%] rounded-md px-3 py-2 ${
                                  isMe
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted"
                                }`}
                                data-testid={`message-${msg.id}`}
                              >
                                <p className="text-sm">{msg.content}</p>
                                <p className={`text-xs mt-1 ${isMe ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                                  {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                        <div ref={messagesEndRef} />
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full text-muted-foreground">
                        <p>No messages yet</p>
                      </div>
                    )}
                  </ScrollArea>
                  <div className="p-4 border-t">
                    <form onSubmit={handleSendMessage} className="flex gap-2">
                      <Input
                        placeholder="Type your reply..."
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        disabled={sendMessageMutation.isPending}
                        data-testid="input-provider-message"
                      />
                      <Button 
                        type="submit" 
                        size="icon"
                        disabled={sendMessageMutation.isPending || !chatMessage.trim()}
                        data-testid="button-send-provider-message"
                      >
                        {sendMessageMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </Button>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-[450px] text-muted-foreground">
                  <div className="text-center">
                    <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Select a conversation to view messages</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
