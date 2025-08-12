import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Play, Pause, Edit, Trash2, Bot } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Automations() {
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" data-testid="page-automations">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
              Automações
            </h1>
            <p className="text-gray-600" data-testid="text-page-subtitle">
              Configure fluxos inteligentes com gatilhos, ações e condições lógicas
            </p>
          </div>
          <Button data-testid="button-create-automation">
            <Plus className="mr-2 h-4 w-4" />
            Nova Automação
          </Button>
        </div>
      </div>

      {/* Empty State */}
      <Card data-testid="card-empty-state">
        <CardContent className="py-12 text-center">
          <div className="mx-auto w-24 h-24 mb-4 text-gray-300">
            <Bot className="w-full h-full" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2" data-testid="text-empty-title">
            Nenhuma automação configurada
          </h3>
          <p className="text-gray-500 mb-4" data-testid="text-empty-description">
            Crie fluxos automatizados para nutrir seus leads e acelerar suas vendas.
          </p>
          <div className="space-y-2 text-sm text-gray-600">
            <p>• Gatilhos: novo lead, mudança de etapa, webhook</p>
            <p>• Ações: envio de mensagens, arquivos, agente IA</p>
            <p>• Condições lógicas: "Se... então..."</p>
          </div>
          <Button className="mt-6" data-testid="button-create-first-automation">
            <Plus className="mr-2 h-4 w-4" />
            Criar Primeira Automação
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}