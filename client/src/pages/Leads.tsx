import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import LeadTable from "@/components/LeadTable";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, Filter, Download, Eye, Edit, Trash2, Phone, Mail, Globe, LayoutGrid, List, Plus, ArrowRight, Users, Target, TrendingUp, GripVertical } from "lucide-react";

interface Lead {
  id: string;
  name: string;
  category: string;
  address: string;
  phone?: string;
  email?: string;
  website?: string;
  rating: number;
  reviewCount: number;
  enrichmentStatus: 'pending' | 'processing' | 'completed' | 'failed';
  funnelStageId?: string;
  createdAt: string;
}

interface FunnelStage {
  id: string;
  name: string;
  color: string;
  position: number;
}

// Kanban Board Component
function KanbanBoard({ leads, stages, onMoveCard }: { 
  leads: Lead[]; 
  stages: FunnelStage[]; 
  onMoveCard: (leadId: string, newStageId: string) => void;
}) {
  const [draggedCard, setDraggedCard] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    setDraggedCard(leadId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, stageId: string) => {
    e.preventDefault();
    if (draggedCard) {
      onMoveCard(draggedCard, stageId);
      setDraggedCard(null);
    }
  };

  return (
    <div className="flex space-x-6 overflow-x-auto pb-4">
      {stages.map((stage) => {
        const stageLeads = leads.filter(lead => lead.funnelStageId === stage.id);
        return (
          <div
            key={stage.id}
            className="flex-shrink-0 w-80"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, stage.id)}
          >
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: stage.color }}
                  />
                  <h3 className="font-medium text-gray-900">{stage.name}</h3>
                </div>
                <Badge variant="secondary">{stageLeads.length}</Badge>
              </div>
              
              <div className="space-y-3 min-h-[400px]">
                {stageLeads.map((lead) => (
                  <div
                    key={lead.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, lead.id)}
                    className={`bg-white rounded-lg p-4 border shadow-sm cursor-move hover:shadow-md transition-shadow ${
                      draggedCard === lead.id ? 'opacity-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-sm text-gray-900 leading-tight">
                        {lead.name}
                      </h4>
                      <GripVertical className="h-4 w-4 text-gray-400" />
                    </div>
                    
                    <div className="space-y-2">
                      <Badge variant="outline" className="text-xs">
                        {lead.category}
                      </Badge>
                      
                      <div className="flex items-center text-xs text-gray-600">
                        <div className="flex items-center mr-3">
                          <span className="text-yellow-500">★</span>
                          <span className="ml-1">{lead.rating}</span>
                        </div>
                        <span>({lead.reviewCount} avaliações)</span>
                      </div>
                      
                      <div className="flex items-center space-x-2 text-xs">
                        {lead.phone && (
                          <div className="flex items-center text-green-600">
                            <Phone className="h-3 w-3 mr-1" />
                            <span>Tel</span>
                          </div>
                        )}
                        {lead.email && (
                          <div className="flex items-center text-blue-600">
                            <Mail className="h-3 w-3 mr-1" />
                            <span>Email</span>
                          </div>
                        )}
                        {lead.website && (
                          <div className="flex items-center text-purple-600">
                            <Globe className="h-3 w-3 mr-1" />
                            <span>Site</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <Badge 
                          variant={
                            lead.enrichmentStatus === 'completed' ? 'default' :
                            lead.enrichmentStatus === 'processing' ? 'secondary' :
                            lead.enrichmentStatus === 'failed' ? 'destructive' : 'outline'
                          }
                          className="text-xs"
                        >
                          {lead.enrichmentStatus === 'completed' ? 'Enriquecido' :
                           lead.enrichmentStatus === 'processing' ? 'Processando' :
                           lead.enrichmentStatus === 'failed' ? 'Falha' : 'Pendente'}
                        </Badge>
                        
                        <div className="flex space-x-1">
                          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                            <Edit className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {stageLeads.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    <Users className="mx-auto h-8 w-8 mb-2" />
                    <p className="text-sm">Nenhum lead nesta etapa</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Leads() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStage, setSelectedStage] = useState<string>('all');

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

  const { data: leads, isLoading: leadsLoading } = useQuery({
    queryKey: ['/api/leads'],
    retry: false,
  });

  const { data: stages, isLoading: stagesLoading } = useQuery({
    queryKey: ['/api/funnel-stages'],
    retry: false,
  });

  const leadsArray = Array.isArray(leads) ? leads : [];
  const stagesArray = Array.isArray(stages) ? stages : [];

  // Mock data for demonstration
  const mockStages: FunnelStage[] = [
    { id: '1', name: 'Novos Leads', color: '#3B82F6', position: 0 },
    { id: '2', name: 'Qualificados', color: '#10B981', position: 1 },
    { id: '3', name: 'Proposta', color: '#F59E0B', position: 2 },
    { id: '4', name: 'Negociação', color: '#EF4444', position: 3 },
    { id: '5', name: 'Fechados', color: '#8B5CF6', position: 4 }
  ];

  const mockLeads: Lead[] = [
    {
      id: '1',
      name: 'Restaurante do João',
      category: 'Restaurante',
      address: 'Rua das Flores, 123 - São Paulo',
      phone: '+55 11 99999-9999',
      email: 'contato@restaurantejoao.com.br',
      website: 'https://restaurantejoao.com.br',
      rating: 4.5,
      reviewCount: 89,
      enrichmentStatus: 'completed',
      funnelStageId: '1',
      createdAt: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      name: 'Academia Fitness Pro',
      category: 'Academia',
      address: 'Av. Paulista, 1000 - São Paulo',
      phone: '+55 11 88888-8888',
      rating: 4.8,
      reviewCount: 156,
      enrichmentStatus: 'processing',
      funnelStageId: '2',
      createdAt: '2024-01-14T14:20:00Z'
    },
    {
      id: '3',
      name: 'Padaria Central',
      category: 'Padaria',
      address: 'Rua Central, 45 - São Paulo',
      rating: 4.2,
      reviewCount: 67,
      enrichmentStatus: 'pending',
      funnelStageId: '1',
      createdAt: '2024-01-13T09:15:00Z'
    },
    {
      id: '4',
      name: 'Clínica Vida Saudável',
      category: 'Clínica Médica',
      address: 'Rua da Saúde, 200 - São Paulo',
      phone: '+55 11 77777-7777',
      email: 'contato@vidasaudavel.com.br',
      website: 'https://vidasaudavel.com.br',
      rating: 4.9,
      reviewCount: 234,
      enrichmentStatus: 'completed',
      funnelStageId: '3',
      createdAt: '2024-01-12T16:45:00Z'
    }
  ];

  const enrichMutation = useMutation({
    mutationFn: async (leadIds: string[]) => {
      const promises = leadIds.map(leadId => 
        apiRequest('POST', `/api/leads/${leadId}/enrich`, {})
      );
      await Promise.all(promises);
    },
    onSuccess: () => {
      toast({
        title: "Enriquecimento iniciado",
        description: "O processo de enriquecimento foi iniciado para os leads selecionados.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/leads'] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      
      toast({
        title: "Erro no enriquecimento",
        description: error.message || "Falha ao iniciar o enriquecimento dos leads.",
        variant: "destructive",
      });
    },
  });

  const moveCardMutation = useMutation({
    mutationFn: async ({ leadId, stageId }: { leadId: string; stageId: string }) => {
      return apiRequest('PUT', `/api/leads/${leadId}`, { funnelStageId: stageId });
    },
    onSuccess: () => {
      toast({
        title: "Lead movido",
        description: "O lead foi movido para a nova etapa com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/leads'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao mover lead",
        description: error.message || "Falha ao mover o lead para a nova etapa.",
        variant: "destructive",
      });
    },
  });

  const handleEnrichSelected = (leadIds: string[]) => {
    enrichMutation.mutate(leadIds);
  };

  const handleMoveCard = (leadId: string, newStageId: string) => {
    moveCardMutation.mutate({ leadId, stageId: newStageId });
  };

  const filteredLeads = mockLeads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStage = selectedStage === 'all' || lead.funnelStageId === selectedStage;
    return matchesSearch && matchesStage;
  });

  const totalLeads = mockLeads.length;
  const enrichedLeads = mockLeads.filter(lead => lead.enrichmentStatus === 'completed').length;
  const avgRating = (mockLeads.reduce((sum, lead) => sum + lead.rating, 0) / mockLeads.length).toFixed(1);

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" data-testid="page-leads">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
              Gerenciamento de Leads
            </h1>
            <p className="text-gray-600" data-testid="text-page-subtitle">
              Visualize, organize e acompanhe seus leads por etapas do funil
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* View Mode Toggle */}
            <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as 'table' | 'kanban')}>
              <TabsList>
                <TabsTrigger value="table" className="flex items-center space-x-2">
                  <List className="h-4 w-4" />
                  <span>Tabela</span>
                </TabsTrigger>
                <TabsTrigger value="kanban" className="flex items-center space-x-2">
                  <LayoutGrid className="h-4 w-4" />
                  <span>Kanban</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
            
            <Button data-testid="button-export-leads">
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total de Leads</p>
                <p className="text-2xl font-bold text-gray-900">{totalLeads}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Target className="h-8 w-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Enriquecidos</p>
                <p className="text-2xl font-bold text-gray-900">{enrichedLeads}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-purple-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Taxa Conversão</p>
                <p className="text-2xl font-bold text-gray-900">8.5%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <span className="text-2xl">⭐</span>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avaliação Média</p>
                <p className="text-2xl font-bold text-gray-900">{avgRating}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar leads por nome ou categoria..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <Select value={selectedStage} onValueChange={setSelectedStage}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filtrar por etapa" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as etapas</SelectItem>
            {mockStages.map((stage) => (
              <SelectItem key={stage.id} value={stage.id}>
                {stage.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Content */}
      {viewMode === 'table' ? (
        <LeadTable 
          leads={filteredLeads}
          onEnrichSelected={handleEnrichSelected}
          isEnriching={enrichMutation.isPending}
        />
      ) : (
        <div className="bg-white rounded-lg border">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium text-gray-900">Funil de Vendas</h2>
              <div className="text-sm text-gray-600">
                {filteredLeads.length} leads no funil
              </div>
            </div>
            <KanbanBoard 
              leads={filteredLeads} 
              stages={mockStages}
              onMoveCard={handleMoveCard}
            />
          </div>
        </div>
      )}
    </div>
  );
}