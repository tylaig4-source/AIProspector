import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import SearchForm from "@/components/SearchForm";
import LeadTable from "@/components/LeadTable";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { LeadWithStage } from "@shared/schema";

export default function GoogleMapsSearch() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [searchResults, setSearchResults] = useState<LeadWithStage[]>([]);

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" data-testid="page-google-maps-search">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
          Pesquisa Google Maps
        </h1>
        <p className="text-gray-600" data-testid="text-page-subtitle">
          Encontre leads qualificados usando filtros avançados do Google Maps
        </p>
      </div>

      <SearchForm 
        onSearch={handleSearch} 
        isLoading={searchMutation.isPending}
      />

      <LeadTable 
        leads={searchResults}
        onEnrichSelected={handleEnrichSelected}
        isEnriching={enrichMutation.isPending}
      />
    </div>
  );
}
