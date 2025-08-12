import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Webhook, Eye, Edit, Trash2, TestTube, CheckCircle, XCircle } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Webhooks() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" data-testid="page-webhooks">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
              Webhooks
            </h1>
            <p className="text-gray-600" data-testid="text-page-subtitle">
              Configure integrações externas com logs detalhados para diagnóstico
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-webhook">
                <Plus className="mr-2 h-4 w-4" />
                Novo Webhook
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="dialog-webhook-form">
              <DialogHeader>
                <DialogTitle>Novo Webhook</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Nome</label>
                  <Input placeholder="Ex: Sistema CRM" data-testid="input-webhook-name" />
                </div>
                <div>
                  <label className="text-sm font-medium">URL do Endpoint</label>
                  <Input placeholder="https://api.exemplo.com/webhook" data-testid="input-webhook-url" />
                </div>
                <div>
                  <label className="text-sm font-medium">Descrição</label>
                  <Textarea placeholder="Descrição opcional do webhook" data-testid="textarea-webhook-description" />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)} data-testid="button-cancel">
                    Cancelar
                  </Button>
                  <Button data-testid="button-save-webhook">Salvar Webhook</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card data-testid="card-total-webhooks">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Webhooks</CardTitle>
            <Webhook className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-webhooks">0</div>
            <p className="text-xs text-muted-foreground">endpoints configurados</p>
          </CardContent>
        </Card>

        <Card data-testid="card-successful-calls">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chamadas Sucesso</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-successful-calls">0</div>
            <p className="text-xs text-muted-foreground">nos últimos 30 dias</p>
          </CardContent>
        </Card>

        <Card data-testid="card-failed-calls">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Chamadas Falhas</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-failed-calls">0</div>
            <p className="text-xs text-muted-foreground">nos últimos 30 dias</p>
          </CardContent>
        </Card>

        <Card data-testid="card-avg-response-time">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo Médio</CardTitle>
            <TestTube className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-avg-response-time">0ms</div>
            <p className="text-xs text-muted-foreground">tempo de resposta</p>
          </CardContent>
        </Card>
      </div>

      {/* Webhooks Table */}
      <Card data-testid="card-webhooks-table">
        <CardHeader>
          <CardTitle>Lista de Webhooks</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>URL</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Última Chamada</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                  <div className="flex flex-col items-center">
                    <Webhook className="h-12 w-12 text-gray-300 mb-4" />
                    <p className="font-medium mb-2" data-testid="text-no-webhooks">Nenhum webhook configurado</p>
                    <p className="text-sm" data-testid="text-no-webhooks-description">
                      Configure webhooks para integrar com sistemas externos
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Recent Logs */}
      <Card className="mt-8" data-testid="card-recent-logs">
        <CardHeader>
          <CardTitle>Logs Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <Eye className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p className="font-medium mb-2" data-testid="text-no-logs">Nenhum log disponível</p>
            <p className="text-sm" data-testid="text-no-logs-description">
              Os logs das chamadas de webhook aparecerão aqui
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}