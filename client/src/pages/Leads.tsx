import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import LeadTable from "@/components/LeadTable";
import { apiRequest } from "@/lib/queryClient";

export default function Leads() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();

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

  const leadsArray = Array.isArray(leads) ? leads : [];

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
      // Invalidate and refetch leads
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

  const handleEnrichSelected = (leadIds: string[]) => {
    enrichMutation.mutate(leadIds);
  };

  if (isLoading || leadsLoading) {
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" data-testid="page-leads">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
          Leads
        </h1>
        <p className="text-gray-600" data-testid="text-page-subtitle">
          Gerencie todos os seus leads coletados e enriquecidos
        </p>
      </div>

      <LeadTable 
        leads={leadsArray}
        onEnrichSelected={handleEnrichSelected}
        isEnriching={enrichMutation.isPending}
      />
    </div>
  );
}
