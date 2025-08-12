import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Plus, Play, Pause, Edit, Trash2, Bot, Zap, MessageSquare, Webhook, Clock, Target, Settings, Mail } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

// Automation Form Component
function AutomationFormComponent({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    trigger: '',
    condition: '',
    actions: [],
    isActive: true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Automação criada com sucesso",
      description: `A automação "${formData.name}" foi configurada.`,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Nome da Automação</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Ex: Boas-vindas para novos leads"
          required
        />
      </div>

      <div>
        <Label htmlFor="description">Descrição</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Descreva o que esta automação faz..."
        />
      </div>

      <div>
        <Label htmlFor="trigger">Gatilho</Label>
        <Select onValueChange={(value) => setFormData({ ...formData, trigger: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Escolha o gatilho" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="new_lead">Novo Lead</SelectItem>
            <SelectItem value="stage_change">Mudança de Etapa</SelectItem>
            <SelectItem value="webhook">Webhook</SelectItem>
            <SelectItem value="time_delay">Atraso de Tempo</SelectItem>
            <SelectItem value="tag_added">Tag Adicionada</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="condition">Condição (Opcional)</Label>
        <Input
          id="condition"
          value={formData.condition}
          onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
          placeholder="Ex: se categoria = 'Restaurante'"
        />
      </div>

      <div className="flex items-center space-x-2">
        <Switch 
          id="active"
          checked={formData.isActive}
          onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
        />
        <Label htmlFor="active">Ativar automação imediatamente</Label>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit">
          Criar Automação
        </Button>
      </div>
    </form>
  );
}

export default function Automations() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedAutomation, setSelectedAutomation] = useState(null);
  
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

  // Fetch automations
  const { data: automations, isLoading: automationsLoading } = useQuery({
    queryKey: ['/api/automations'],
    retry: false,
  });

  const automationsArray = Array.isArray(automations) ? automations : [];

  // Mock automations for demonstration
  const mockAutomations = [
    {
      id: '1',
      name: 'Boas-vindas Novo Lead',
      description: 'Mensagem automática quando novo lead é adicionado',
      trigger: 'Novo Lead',
      actions: ['WhatsApp', 'Email'],
      isActive: true,
      createdAt: '2024-01-15'
    },
    {
      id: '2',
      name: 'Follow-up Interessados',
      description: 'Sequência de mensagens para leads interessados',
      trigger: 'Mudança de Etapa',
      actions: ['WhatsApp', 'Agente IA'],
      isActive: false,
      createdAt: '2024-01-10'
    },
    {
      id: '3',
      name: 'Nutrição por Categoria',
      description: 'Conteúdo personalizado baseado na categoria do lead',
      trigger: 'Tag Adicionada',
      actions: ['WhatsApp', 'Email', 'Agente IA'],
      isActive: true,
      createdAt: '2024-01-08'
    }
  ];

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
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-automation">
                <Plus className="mr-2 h-4 w-4" />
                Nova Automação
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Criar Nova Automação</DialogTitle>
              </DialogHeader>
              <AutomationFormComponent onClose={() => setIsCreateDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Zap className="h-8 w-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Automações Ativas</p>
                <p className="text-2xl font-bold text-gray-900">{mockAutomations.filter(a => a.isActive).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Target className="h-8 w-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Execuções Hoje</p>
                <p className="text-2xl font-bold text-gray-900">47</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <MessageSquare className="h-8 w-8 text-purple-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Mensagens Enviadas</p>
                <p className="text-2xl font-bold text-gray-900">156</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-orange-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Taxa de Sucesso</p>
                <p className="text-2xl font-bold text-gray-900">96%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Automations List */}
      {mockAutomations.length === 0 ? (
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
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {mockAutomations.map((automation) => (
            <Card key={automation.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`w-3 h-3 rounded-full ${automation.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{automation.name}</h3>
                      <p className="text-gray-600 text-sm">{automation.description}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <Badge variant="outline">
                          <Zap className="w-3 h-3 mr-1" />
                          {automation.trigger}
                        </Badge>
                        {automation.actions.map((action) => (
                          <Badge key={action} variant="secondary">
                            {action === 'WhatsApp' && <MessageSquare className="w-3 h-3 mr-1" />}
                            {action === 'Email' && <Mail className="w-3 h-3 mr-1" />}
                            {action === 'Agente IA' && <Bot className="w-3 h-3 mr-1" />}
                            {action}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      checked={automation.isActive}
                      onCheckedChange={(checked) => {
                        toast({
                          title: checked ? "Automação ativada" : "Automação desativada",
                          description: `${automation.name} foi ${checked ? 'ativada' : 'desativada'}.`,
                        });
                      }}
                    />
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Settings className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}