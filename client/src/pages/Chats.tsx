import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  MessageCircle, 
  Send, 
  Phone, 
  Video, 
  MoreVertical, 
  Search, 
  Filter,
  Bot,
  User,
  Clock,
  CheckCheck,
  Paperclip,
  Smile,
  Star
} from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Chat {
  id: string;
  leadName: string;
  leadAvatar?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  status: 'online' | 'offline' | 'typing';
  platform: 'whatsapp' | 'telegram' | 'webchat';
}

interface Message {
  id: string;
  chatId: string;
  content: string;
  timestamp: string;
  isFromBot: boolean;
  isFromUser: boolean;
  status: 'sent' | 'delivered' | 'read';
  type: 'text' | 'image' | 'file' | 'audio';
}

export default function Chats() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Mock data for demonstration
  const mockChats: Chat[] = [
    {
      id: '1',
      leadName: 'Maria Silva',
      lastMessage: 'Olá! Gostaria de saber mais sobre os produtos.',
      lastMessageTime: '14:32',
      unreadCount: 2,
      status: 'online',
      platform: 'whatsapp'
    },
    {
      id: '2',
      leadName: 'João Santos',
      lastMessage: 'Obrigado pela informação!',
      lastMessageTime: '13:45',
      unreadCount: 0,
      status: 'offline',
      platform: 'telegram'
    },
    {
      id: '3',
      leadName: 'Ana Costa',
      lastMessage: 'Quando posso agendar uma reunião?',
      lastMessageTime: '12:15',
      unreadCount: 1,
      status: 'typing',
      platform: 'webchat'
    }
  ];

  const mockMessages: Message[] = [
    {
      id: '1',
      chatId: '1',
      content: 'Olá! Como posso ajudá-la hoje?',
      timestamp: '14:30',
      isFromBot: true,
      isFromUser: false,
      status: 'read',
      type: 'text'
    },
    {
      id: '2',
      chatId: '1',
      content: 'Olá! Gostaria de saber mais sobre os produtos.',
      timestamp: '14:32',
      isFromBot: false,
      isFromUser: true,
      status: 'read',
      type: 'text'
    },
    {
      id: '3',
      chatId: '1',
      content: 'Perfeito! Temos várias opções que podem interessar você. Posso enviar nosso catálogo?',
      timestamp: '14:33',
      isFromBot: false,
      isFromUser: false,
      status: 'delivered',
      type: 'text'
    }
  ];

  const filteredChats = mockChats.filter(chat =>
    chat.leadName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedChatMessages = mockMessages.filter(msg => msg.chatId === selectedChat);

  const sendMessage = useMutation({
    mutationFn: async (message: string) => {
      // Mock API call
      return new Promise(resolve => setTimeout(resolve, 1000));
    },
    onSuccess: () => {
      setNewMessage("");
      toast({
        title: "Mensagem enviada",
        description: "Sua mensagem foi enviada com sucesso.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao enviar mensagem",
        description: error.message || "Falha ao enviar a mensagem.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() && selectedChat) {
      sendMessage.mutate(newMessage);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChatMessages]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-96 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" data-testid="page-chats">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
          Central de Conversas
        </h1>
        <p className="text-gray-600" data-testid="text-page-subtitle">
          Gerencie todas as conversas com leads em um só lugar
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <MessageCircle className="h-8 w-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Conversas Ativas</p>
                <p className="text-2xl font-bold text-gray-900">{mockChats.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Bot className="h-8 w-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Mensagens Bot</p>
                <p className="text-2xl font-bold text-gray-900">
                  {mockMessages.filter(m => m.isFromBot).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <User className="h-8 w-8 text-purple-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Mensagens Humanas</p>
                <p className="text-2xl font-bold text-gray-900">
                  {mockMessages.filter(m => m.isFromUser === false && m.isFromBot === false).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-orange-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Tempo Médio Resposta</p>
                <p className="text-2xl font-bold text-gray-900">2min</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[600px]">
        {/* Chat List */}
        <div className="lg:col-span-4">
          <Card className="h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Conversas</CardTitle>
                <Badge variant="secondary">{filteredChats.length}</Badge>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Buscar conversas..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[480px]">
                {filteredChats.map((chat) => (
                  <div
                    key={chat.id}
                    className={`p-4 cursor-pointer transition-colors border-l-4 ${
                      selectedChat === chat.id
                        ? 'bg-blue-50 border-blue-500'
                        : 'hover:bg-gray-50 border-transparent'
                    }`}
                    onClick={() => setSelectedChat(chat.id)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Avatar>
                          <AvatarImage src={chat.leadAvatar} />
                          <AvatarFallback>{chat.leadName[0]}</AvatarFallback>
                        </Avatar>
                        <div
                          className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                            chat.status === 'online' ? 'bg-green-500' :
                            chat.status === 'typing' ? 'bg-yellow-500' : 'bg-gray-400'
                          }`}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {chat.leadName}
                          </p>
                          <div className="flex items-center space-x-1">
                            {chat.platform === 'whatsapp' && (
                              <Badge variant="outline" className="text-xs">WhatsApp</Badge>
                            )}
                            {chat.platform === 'telegram' && (
                              <Badge variant="outline" className="text-xs">Telegram</Badge>
                            )}
                            {chat.platform === 'webchat' && (
                              <Badge variant="outline" className="text-xs">Web</Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-600 truncate">
                            {chat.status === 'typing' ? 'Digitando...' : chat.lastMessage}
                          </p>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-gray-500">{chat.lastMessageTime}</span>
                            {chat.unreadCount > 0 && (
                              <Badge variant="destructive" className="text-xs">
                                {chat.unreadCount}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Chat Window */}
        <div className="lg:col-span-8">
          {selectedChat ? (
            <Card className="h-full flex flex-col">
              {/* Chat Header */}
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback>
                        {mockChats.find(c => c.id === selectedChat)?.leadName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="text-lg font-medium">
                        {mockChats.find(c => c.id === selectedChat)?.leadName}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {mockChats.find(c => c.id === selectedChat)?.status === 'online' ? 'Online agora' :
                         mockChats.find(c => c.id === selectedChat)?.status === 'typing' ? 'Digitando...' :
                         'Última vez online: há 5 min'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm">
                      <Phone className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Video className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="flex-1 p-0">
                <ScrollArea className="h-[380px] p-4">
                  <div className="space-y-4">
                    {selectedChatMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.isFromUser ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            message.isFromUser
                              ? 'bg-blue-500 text-white'
                              : message.isFromBot
                              ? 'bg-gray-100 text-gray-900'
                              : 'bg-green-100 text-gray-900'
                          }`}
                        >
                          {message.isFromBot && (
                            <div className="flex items-center mb-1">
                              <Bot className="h-3 w-3 mr-1" />
                              <span className="text-xs">Bot</span>
                            </div>
                          )}
                          <p className="text-sm">{message.content}</p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-xs opacity-70">{message.timestamp}</span>
                            {message.isFromUser && (
                              <CheckCheck className={`h-3 w-3 ${
                                message.status === 'read' ? 'text-blue-200' : 'text-white opacity-70'
                              }`} />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
              </CardContent>

              {/* Message Input */}
              <div className="p-4 border-t">
                <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                  <Button type="button" variant="ghost" size="sm">
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="sm">
                    <Smile className="h-4 w-4" />
                  </Button>
                  <Input
                    placeholder="Digite sua mensagem..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1"
                  />
                  <Button 
                    type="submit" 
                    disabled={!newMessage.trim() || sendMessage.isPending}
                    size="sm"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </Card>
          ) : (
            <Card className="h-full flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Selecione uma conversa
                </h3>
                <p className="text-gray-500">
                  Escolha uma conversa na lista para começar a responder
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}