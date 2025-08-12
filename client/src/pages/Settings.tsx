import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Settings, User, Bell, Key, Globe, Bot } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function SettingsPage() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" data-testid="page-settings">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
          Configurações
        </h1>
        <p className="text-gray-600" data-testid="text-page-subtitle">
          Gerencie suas preferências, integrações e configurações da plataforma
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6" data-testid="tabs-settings">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile" data-testid="tab-profile">
            <User className="mr-2 h-4 w-4" />
            Perfil
          </TabsTrigger>
          <TabsTrigger value="notifications" data-testid="tab-notifications">
            <Bell className="mr-2 h-4 w-4" />
            Notificações
          </TabsTrigger>
          <TabsTrigger value="integrations" data-testid="tab-integrations">
            <Key className="mr-2 h-4 w-4" />
            Integrações
          </TabsTrigger>
          <TabsTrigger value="ai" data-testid="tab-ai">
            <Bot className="mr-2 h-4 w-4" />
            IA
          </TabsTrigger>
          <TabsTrigger value="general" data-testid="tab-general">
            <Globe className="mr-2 h-4 w-4" />
            Geral
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" data-testid="content-profile">
          <Card>
            <CardHeader>
              <CardTitle>Informações do Perfil</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Nome</Label>
                  <Input
                    id="firstName"
                    defaultValue={(user as any)?.firstName || ""}
                    data-testid="input-first-name"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Sobrenome</Label>
                  <Input
                    id="lastName"
                    defaultValue={(user as any)?.lastName || ""}
                    data-testid="input-last-name"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  defaultValue={(user as any)?.email || ""}
                  disabled
                  data-testid="input-email"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Email não pode ser alterado
                </p>
              </div>
              <Button data-testid="button-save-profile">
                Salvar Alterações
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" data-testid="content-notifications">
          <Card>
            <CardHeader>
              <CardTitle>Preferências de Notificação</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Novos leads encontrados</Label>
                  <p className="text-sm text-gray-500">
                    Receba notificações quando novos leads forem encontrados
                  </p>
                </div>
                <Switch data-testid="switch-new-leads" />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div>
                  <Label>Dados enriquecidos</Label>
                  <p className="text-sm text-gray-500">
                    Notificações sobre enriquecimento de dados dos leads
                  </p>
                </div>
                <Switch data-testid="switch-enrichment" />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div>
                  <Label>Mudanças no funil</Label>
                  <p className="text-sm text-gray-500">
                    Quando leads mudarem de etapa no funil
                  </p>
                </div>
                <Switch data-testid="switch-funnel-changes" />
              </div>
              
              <Button data-testid="button-save-notifications">
                Salvar Preferências
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" data-testid="content-integrations">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Google Maps API</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="gmapsKey">Chave da API</Label>
                    <Input
                      id="gmapsKey"
                      type="password"
                      placeholder="Insira sua chave do Google Maps API"
                      data-testid="input-gmaps-key"
                    />
                  </div>
                  <Button data-testid="button-save-gmaps">Salvar</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Evolution API (WhatsApp)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="evolutionUrl">URL do Servidor</Label>
                    <Input
                      id="evolutionUrl"
                      placeholder="https://seu-servidor-evolution.com"
                      data-testid="input-evolution-url"
                    />
                  </div>
                  <div>
                    <Label htmlFor="evolutionToken">Token de Acesso</Label>
                    <Input
                      id="evolutionToken"
                      type="password"
                      placeholder="Token da Evolution API"
                      data-testid="input-evolution-token"
                    />
                  </div>
                  <Button data-testid="button-save-evolution">Salvar</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ai" data-testid="content-ai">
          <Card>
            <CardHeader>
              <CardTitle>Configurações de IA</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="openaiKey">OpenAI API Key</Label>
                <Input
                  id="openaiKey"
                  type="password"
                  placeholder="sk-..."
                  data-testid="input-openai-key"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Necessário para personalização automática de mensagens
                </p>
              </div>
              
              <div>
                <Label htmlFor="aiModel">Modelo de IA</Label>
                <Select data-testid="select-ai-model">
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o modelo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                    <SelectItem value="gpt-4">GPT-4</SelectItem>
                    <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="aiPrompt">Prompt Personalizado</Label>
                <Textarea
                  id="aiPrompt"
                  placeholder="Descreva como a IA deve personalizar as mensagens..."
                  className="min-h-[100px]"
                  data-testid="textarea-ai-prompt"
                />
              </div>
              
              <Button data-testid="button-save-ai">
                Salvar Configurações
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="general" data-testid="content-general">
          <Card>
            <CardHeader>
              <CardTitle>Configurações Gerais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="timezone">Fuso Horário</Label>
                <Select data-testid="select-timezone">
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione seu fuso horário" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="America/Sao_Paulo">São Paulo (GMT-3)</SelectItem>
                    <SelectItem value="America/New_York">Nova York (GMT-5)</SelectItem>
                    <SelectItem value="Europe/London">Londres (GMT+0)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="language">Idioma</Label>
                <Select data-testid="select-language">
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o idioma" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                    <SelectItem value="en-US">English (US)</SelectItem>
                    <SelectItem value="es-ES">Español</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div>
                  <Label>Modo escuro</Label>
                  <p className="text-sm text-gray-500">
                    Ativar tema escuro da interface
                  </p>
                </div>
                <Switch data-testid="switch-dark-mode" />
              </div>
              
              <Button data-testid="button-save-general">
                Salvar Configurações
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}