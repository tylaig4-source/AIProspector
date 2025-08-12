import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Users, Filter, TrendingUp } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Dashboard() {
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

  const { data: leads, isLoading: leadsLoading } = useQuery({
    queryKey: ['/api/leads'],
    retry: false,
  });

  const { data: funnelStages, isLoading: stagesLoading } = useQuery({
    queryKey: ['/api/funnel-stages'],
    retry: false,
  });

  if (isLoading || leadsLoading || stagesLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const totalLeads = Array.isArray(leads) ? leads.length : 0;
  const totalStages = Array.isArray(funnelStages) ? funnelStages.length : 0;
  const enrichedLeads = Array.isArray(leads) ? leads.filter((lead: any) => lead.enrichmentStatus === 'completed').length : 0;
  const pendingLeads = Array.isArray(leads) ? leads.filter((lead: any) => lead.enrichmentStatus === 'pending').length : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" data-testid="page-dashboard">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-dashboard-title">
          Dashboard
        </h1>
        <p className="text-gray-600" data-testid="text-dashboard-subtitle">
          Visão geral da sua prospecção e performance
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card data-testid="card-total-leads">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-leads">
              {totalLeads}
            </div>
            <p className="text-xs text-muted-foreground">
              leads coletados
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-enriched-leads">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Leads Enriquecidos</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-enriched-leads">
              {enrichedLeads}
            </div>
            <p className="text-xs text-muted-foreground">
              dados completos
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-pending-leads">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-pending-leads">
              {pendingLeads}
            </div>
            <p className="text-xs text-muted-foreground">
              aguardando enriquecimento
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-funnel-stages">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Etapas do Funil</CardTitle>
            <Filter className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-funnel-stages">
              {totalStages}
            </div>
            <p className="text-xs text-muted-foreground">
              etapas configuradas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Próximos Passos</h4>
              <div className="space-y-2 text-sm text-gray-600">
                {totalLeads === 0 && (
                  <p data-testid="text-next-step-search">
                    • Faça sua primeira pesquisa no Google Maps
                  </p>
                )}
                {pendingLeads > 0 && (
                  <p data-testid="text-next-step-enrich">
                    • {pendingLeads} leads aguardando enriquecimento de dados
                  </p>
                )}
                {totalStages === 0 && (
                  <p data-testid="text-next-step-funnel">
                    • Configure as etapas do seu funil de vendas
                  </p>
                )}
                {totalLeads > 0 && pendingLeads === 0 && totalStages > 0 && (
                  <p data-testid="text-next-step-automation">
                    • Configure automações para nutrir seus leads
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-recent-activity">
          <CardHeader>
            <CardTitle>Atividade Recente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {totalLeads === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4" data-testid="text-no-activity">
                  Nenhuma atividade ainda. Comece fazendo sua primeira pesquisa!
                </p>
              ) : (
                <div className="space-y-2 text-sm">
                  <p data-testid="text-activity-leads">
                    {totalLeads} leads coletados
                  </p>
                  {enrichedLeads > 0 && (
                    <p data-testid="text-activity-enriched">
                      {enrichedLeads} leads enriquecidos com sucesso
                    </p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
