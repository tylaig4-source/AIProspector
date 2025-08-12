import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import SearchForm from "@/components/SearchForm";
import LeadTable from "@/components/LeadTable";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { LeadWithStage } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Bookmark, Plus, Trash2, Search, MapPin } from "lucide-react";

export default function GoogleMapsSearch() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [searchResults, setSearchResults] = useState<LeadWithStage[]>([]);
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  
  // Fetch search templates
  const { data: templates = [], isLoading: templatesLoading } = useQuery({
    queryKey: ['/api/search-templates'],
    retry: false,
  });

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

  const searchMutation = useMutation({
    mutationFn: async (searchData: any) => {
      const response = await apiRequest('POST', '/api/google-maps/search', searchData);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.results) {
        setSearchResults(data.results);
        toast({
          title: "Pesquisa concluída",
          description: `${data.results.length} leads encontrados.`,
        });
      } else {
        toast({
          title: "Aviso",
          description: data.message || "Nenhum resultado encontrado.",
          variant: "destructive",
        });
      }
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
        title: "Erro na pesquisa",
        description: error.message || "Falha ao executar a pesquisa no Google Maps.",
        variant: "destructive",
      });
    },
  });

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
      // Refresh results to show updated status
      // In a real app, you might want to use WebSocket or polling for real-time updates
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

  const handleSearch = (searchData: any) => {
    searchMutation.mutate(searchData);
  };

  const handleEnrichSelected = (leadIds: string[]) => {
    enrichMutation.mutate(leadIds);
  };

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

  const templatesArray = Array.isArray(templates) ? templates : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" data-testid="page-google-maps-search">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
              Pesquisa Google Maps
            </h1>
            <p className="text-gray-600" data-testid="text-page-subtitle">
              Encontre leads qualificados usando filtros avançados do Google Maps
            </p>
          </div>
          <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-templates">
                <Bookmark className="mr-2 h-4 w-4" />
                Templates ({templatesArray.length})
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="dialog-templates">
              <DialogHeader>
                <DialogTitle>Templates de Busca Salvos</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {templatesArray.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Bookmark className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                    <p>Nenhum template salvo ainda</p>
                    <p className="text-sm">Use o botão "Salvar Template" no formulário de busca</p>
                  </div>
                ) : (
                  templatesArray.map((template: any) => (
                    <Card key={template.id} className="cursor-pointer hover:bg-gray-50">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium text-gray-900">{template.name}</h4>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {template.category && (
                                <Badge variant="secondary">{template.category}</Badge>
                              )}
                              {template.location && (
                                <Badge variant="outline">
                                  <MapPin className="w-3 h-3 mr-1" />
                                  {template.location}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              // Handle delete template
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Search className="h-8 w-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Buscas Hoje</p>
                <p className="text-2xl font-bold text-gray-900">0</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <MapPin className="h-8 w-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Leads Encontrados</p>
                <p className="text-2xl font-bold text-gray-900">{searchResults.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Bookmark className="h-8 w-8 text-purple-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Templates Salvos</p>
                <p className="text-2xl font-bold text-gray-900">{templatesArray.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Plus className="h-8 w-8 text-orange-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Taxa Conversão</p>
                <p className="text-2xl font-bold text-gray-900">0%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <SearchForm 
            onSearch={handleSearch} 
            isLoading={searchMutation.isPending}
          />
        </div>
        
        <div className="lg:col-span-2">
          <LeadTable 
            leads={searchResults}
            onEnrichSelected={handleEnrichSelected}
            isEnriching={enrichMutation.isPending}
          />
        </div>
      </div>
    </div>
  );
}
