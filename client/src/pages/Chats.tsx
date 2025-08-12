import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { MessageCircle, Search, Phone, Mail, Bot, User } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Chats() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  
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

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" data-testid="page-chats">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
          Chats
        </h1>
        <p className="text-gray-600" data-testid="text-page-subtitle">
          Histórico unificado de conversas com intervenção manual e IA
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat List */}
        <Card className="lg:col-span-1" data-testid="card-chat-list">
          <CardHeader className="pb-4">
            <div className="flex justify-between items-center">
              <CardTitle className="text-lg">Conversas</CardTitle>
              <Badge variant="secondary" data-testid="badge-chat-count">0 ativas</Badge>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar conversas..."
                className="pl-10"
                data-testid="input-search-chats"
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <MessageCircle className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <h3 className="text-sm font-medium text-gray-900 mb-2" data-testid="text-no-chats">
                Nenhuma conversa ainda
              </h3>
              <p className="text-xs text-gray-500" data-testid="text-no-chats-description">
                As conversas aparecerão aqui quando você começar a interagir com seus leads
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Chat Window */}
        <Card className="lg:col-span-2" data-testid="card-chat-window">
          <CardHeader className="border-b">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-lg" data-testid="text-chat-title">
                  Selecione uma conversa
                </CardTitle>
                <p className="text-sm text-gray-500">
                  Escolha uma conversa da lista para visualizar o histórico
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" disabled data-testid="button-call">
                  <Phone className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" disabled data-testid="button-email">
                  <Mail className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-96 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <MessageCircle className="mx-auto h-16 w-16 text-gray-200 mb-4" />
                <p data-testid="text-no-conversation-selected">
                  Nenhuma conversa selecionada
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stats Cards */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card data-testid="card-total-messages">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Mensagens</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-messages">0</div>
            <p className="text-xs text-muted-foreground">mensagens enviadas</p>
          </CardContent>
        </Card>

        <Card data-testid="card-ai-responses">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Respostas IA</CardTitle>
            <Bot className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-ai-responses">0</div>
            <p className="text-xs text-muted-foreground">respostas automáticas</p>
          </CardContent>
        </Card>

        <Card data-testid="card-manual-responses">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Intervenções Manuais</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-manual-responses">0</div>
            <p className="text-xs text-muted-foreground">respostas manuais</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}