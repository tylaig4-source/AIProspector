import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Plus, Edit, Trash2 } from "lucide-react";
import { FunnelStage } from "@shared/schema";

const stageFormSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  color: z.string().optional(),
});

type StageFormData = z.infer<typeof stageFormSchema>;

const colorOptions = [
  { value: '#3B82F6', label: 'Azul', class: 'bg-blue-500' },
  { value: '#10B981', label: 'Verde', class: 'bg-green-500' },
  { value: '#F59E0B', label: 'Amarelo', class: 'bg-yellow-500' },
  { value: '#EF4444', label: 'Vermelho', class: 'bg-red-500' },
  { value: '#8B5CF6', label: 'Roxo', class: 'bg-purple-500' },
  { value: '#F97316', label: 'Laranja', class: 'bg-orange-500' },
];

export default function Funnel() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<FunnelStage | null>(null);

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

  const { data: stages, isLoading: stagesLoading } = useQuery({
    queryKey: ['/api/funnel-stages'],
    retry: false,
  });

  const stagesArray = Array.isArray(stages) ? stages : [];

  const form = useForm<StageFormData>({
    resolver: zodResolver(stageFormSchema),
    defaultValues: {
      name: "",
      color: "#3B82F6",
    },
  });

  const createStageMutation = useMutation({
    mutationFn: async (stageData: StageFormData) => {
      const response = await apiRequest('POST', '/api/funnel-stages', stageData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Etapa criada",
        description: "Nova etapa do funil criada com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/funnel-stages'] });
      setIsDialogOpen(false);
      form.reset();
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
        title: "Erro",
        description: error.message || "Falha ao criar etapa do funil.",
        variant: "destructive",
      });
    },
  });

  const updateStageMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: StageFormData }) => {
      const response = await apiRequest('PUT', `/api/funnel-stages/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Etapa atualizada",
        description: "Etapa do funil atualizada com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/funnel-stages'] });
      setIsDialogOpen(false);
      setEditingStage(null);
      form.reset();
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
        title: "Erro",
        description: error.message || "Falha ao atualizar etapa do funil.",
        variant: "destructive",
      });
    },
  });

  const deleteStageMutation = useMutation({
    mutationFn: async (stageId: string) => {
      await apiRequest('DELETE', `/api/funnel-stages/${stageId}`, {});
    },
    onSuccess: () => {
      toast({
        title: "Etapa removida",
        description: "Etapa do funil removida com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/funnel-stages'] });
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
        title: "Erro",
        description: error.message || "Falha ao remover etapa do funil.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: StageFormData) => {
    if (editingStage) {
      updateStageMutation.mutate({ id: editingStage.id, data });
    } else {
      createStageMutation.mutate(data);
    }
  };

  const handleEdit = (stage: FunnelStage) => {
    setEditingStage(stage);
    form.setValue('name', stage.name);
    form.setValue('color', stage.color || '#3B82F6');
    setIsDialogOpen(true);
  };

  const handleDelete = (stageId: string) => {
    if (confirm('Tem certeza que deseja remover esta etapa?')) {
      deleteStageMutation.mutate(stageId);
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingStage(null);
    form.reset();
  };

  if (isLoading || stagesLoading) {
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" data-testid="page-funnel">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-page-title">
              Funil de Vendas
            </h1>
            <p className="text-gray-600" data-testid="text-page-subtitle">
              Configure as etapas do seu processo de vendas
            </p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-stage">
                <Plus className="mr-2 h-4 w-4" />
                Nova Etapa
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="dialog-stage-form">
              <DialogHeader>
                <DialogTitle data-testid="text-dialog-title">
                  {editingStage ? 'Editar Etapa' : 'Nova Etapa do Funil'}
                </DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel data-testid="label-stage-name">Nome da Etapa</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Ex: Prospecção, Contato Inicial, Proposta..." 
                            {...field} 
                            data-testid="input-stage-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="color"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel data-testid="label-stage-color">Cor</FormLabel>
                        <div className="flex gap-2 flex-wrap">
                          {colorOptions.map((color) => (
                            <button
                              key={color.value}
                              type="button"
                              className={`w-8 h-8 rounded-full ${color.class} border-2 ${
                                field.value === color.value ? 'border-gray-800' : 'border-gray-300'
                              }`}
                              onClick={() => field.onChange(color.value)}
                              data-testid={`button-color-${color.label.toLowerCase()}`}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={handleCloseDialog}
                      data-testid="button-cancel"
                    >
                      Cancelar
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createStageMutation.isPending || updateStageMutation.isPending}
                      data-testid="button-save"
                    >
                      {editingStage ? 'Atualizar' : 'Criar'} Etapa
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {stagesArray.length === 0 ? (
        <Card data-testid="card-empty-state">
          <CardContent className="py-12 text-center">
            <div className="mx-auto w-24 h-24 mb-4 text-gray-300">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path 
                  d="M3 13H11L14 9L17 13H21" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2" data-testid="text-empty-title">
              Nenhuma etapa configurada
            </h3>
            <p className="text-gray-500 mb-4" data-testid="text-empty-description">
              Configure as etapas do seu funil de vendas para organizar melhor seus leads.
            </p>
            <Button onClick={() => setIsDialogOpen(true)} data-testid="button-add-first-stage">
              <Plus className="mr-2 h-4 w-4" />
              Criar Primeira Etapa
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {stagesArray.map((stage: FunnelStage, index: number) => (
            <Card key={stage.id} className="relative" data-testid={`card-stage-${stage.id}`}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: stage.color || '#3B82F6' }}
                      data-testid={`color-indicator-${stage.id}`}
                    />
                    <CardTitle className="text-sm font-medium" data-testid={`text-stage-name-${stage.id}`}>
                      {stage.name}
                    </CardTitle>
                  </div>
                  <div className="flex space-x-1">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleEdit(stage)}
                      data-testid={`button-edit-${stage.id}`}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDelete(stage.id)}
                      data-testid={`button-delete-${stage.id}`}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Badge variant="secondary" data-testid={`badge-position-${stage.id}`}>
                  Posição {stage.position}
                </Badge>
                <p className="text-sm text-gray-500 mt-2" data-testid={`text-stage-info-${stage.id}`}>
                  0 leads nesta etapa
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
