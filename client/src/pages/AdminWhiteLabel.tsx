import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Palette, 
  Upload, 
  Save, 
  Eye, 
  Settings, 
  Globe, 
  Smartphone,
  Monitor,
  Tablet,
  RefreshCw,
  Crown
} from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface WhiteLabelConfig {
  id: string;
  companyName: string;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  isActive: boolean;
  customDomain?: string;
  faviconUrl?: string;
  loginBackgroundUrl?: string;
  customCss?: string;
}

export default function AdminWhiteLabel() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [config, setConfig] = useState<WhiteLabelConfig>({
    id: '1',
    companyName: 'LeadPro',
    primaryColor: '#3B82F6',
    secondaryColor: '#1E40AF',
    accentColor: '#10B981',
    isActive: true,
    customDomain: '',
    faviconUrl: '',
    loginBackgroundUrl: '',
    customCss: ''
  });
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  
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

  // Check if user is admin
  useEffect(() => {
    if (!isLoading && user && user.role !== 'admin') {
      toast({
        title: "Acesso Negado",
        description: "Você precisa ser administrador para acessar esta página.",
        variant: "destructive",
      });
      // Redirect to dashboard
      window.location.href = "/";
      return;
    }
  }, [isLoading, user, toast]);

  const { data: whiteLabelConfig, isLoading: configLoading } = useQuery({
    queryKey: ['/api/admin/whitelabel'],
    retry: false,
    enabled: !!user && user.role === 'admin'
  });

  const saveMutation = useMutation({
    mutationFn: async (configData: Partial<WhiteLabelConfig>) => {
      return apiRequest('PUT', '/api/admin/whitelabel', configData);
    },
    onSuccess: () => {
      toast({
        title: "Configuração salva",
        description: "As configurações de white label foram atualizadas com sucesso.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/whitelabel'] });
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
        title: "Erro ao salvar",
        description: error.message || "Falha ao salvar as configurações.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    saveMutation.mutate(config);
  };

  const handleColorChange = (colorType: 'primaryColor' | 'secondaryColor' | 'accentColor', value: string) => {
    setConfig(prev => ({ ...prev, [colorType]: value }));
    
    // Apply color change immediately to preview
    if (colorType === 'primaryColor') {
      document.documentElement.style.setProperty('--primary', value);
    } else if (colorType === 'secondaryColor') {
      document.documentElement.style.setProperty('--secondary', value);
    } else if (colorType === 'accentColor') {
      document.documentElement.style.setProperty('--accent', value);
    }
  };

  const resetToDefault = () => {
    const defaultConfig = {
      ...config,
      companyName: 'LeadPro',
      primaryColor: '#3B82F6',
      secondaryColor: '#1E40AF',
      accentColor: '#10B981',
      customDomain: '',
      faviconUrl: '',
      loginBackgroundUrl: '',
      customCss: ''
    };
    
    setConfig(defaultConfig);
    
    // Reset CSS variables
    document.documentElement.style.setProperty('--primary', '#3B82F6');
    document.documentElement.style.setProperty('--secondary', '#1E40AF');
    document.documentElement.style.setProperty('--accent', '#10B981');
    
    toast({
      title: "Configuração resetada",
      description: "As configurações foram restauradas para os valores padrão.",
    });
  };

  if (isLoading || configLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-96 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6" data-testid="page-admin-whitelabel">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Crown className="h-6 w-6 text-yellow-500" />
              <h1 className="text-2xl font-bold text-gray-900" data-testid="text-page-title">
                White Label Admin
              </h1>
            </div>
            <p className="text-gray-600" data-testid="text-page-subtitle">
              Configure a aparência e identidade visual da plataforma
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={resetToDefault}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Resetar
            </Button>
            <Button 
              onClick={handleSave}
              disabled={saveMutation.isPending}
            >
              <Save className="mr-2 h-4 w-4" />
              Salvar Alterações
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration Panel */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="mr-2 h-5 w-5" />
                Configurações
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="brand" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="brand">Marca</TabsTrigger>
                  <TabsTrigger value="colors">Cores</TabsTrigger>
                  <TabsTrigger value="advanced">Avançado</TabsTrigger>
                </TabsList>
                
                <TabsContent value="brand" className="space-y-4 mt-4">
                  <div>
                    <Label htmlFor="company-name">Nome da Empresa</Label>
                    <Input
                      id="company-name"
                      value={config.companyName}
                      onChange={(e) => setConfig(prev => ({ ...prev, companyName: e.target.value }))}
                      placeholder="Nome da sua empresa"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="logo-url">URL do Logo</Label>
                    <Input
                      id="logo-url"
                      value={config.logoUrl || ''}
                      onChange={(e) => setConfig(prev => ({ ...prev, logoUrl: e.target.value }))}
                      placeholder="https://exemplo.com/logo.png"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Recomendado: 200x60px, formato PNG/SVG
                    </p>
                  </div>
                  
                  <div>
                    <Label htmlFor="favicon-url">URL do Favicon</Label>
                    <Input
                      id="favicon-url"
                      value={config.faviconUrl || ''}
                      onChange={(e) => setConfig(prev => ({ ...prev, faviconUrl: e.target.value }))}
                      placeholder="https://exemplo.com/favicon.ico"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Formato ICO, 32x32px
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="is-active"
                      checked={config.isActive}
                      onCheckedChange={(checked) => setConfig(prev => ({ ...prev, isActive: checked }))}
                    />
                    <Label htmlFor="is-active">Ativar White Label</Label>
                  </div>
                </TabsContent>
                
                <TabsContent value="colors" className="space-y-4 mt-4">
                  <div>
                    <Label htmlFor="primary-color">Cor Primária</Label>
                    <div className="flex items-center space-x-2">
                      <Input
                        id="primary-color"
                        type="color"
                        value={config.primaryColor}
                        onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                        className="w-16 h-10 p-1"
                      />
                      <Input
                        value={config.primaryColor}
                        onChange={(e) => handleColorChange('primaryColor', e.target.value)}
                        placeholder="#3B82F6"
                        className="flex-1"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="secondary-color">Cor Secundária</Label>
                    <div className="flex items-center space-x-2">
                      <Input
                        id="secondary-color"
                        type="color"
                        value={config.secondaryColor}
                        onChange={(e) => handleColorChange('secondaryColor', e.target.value)}
                        className="w-16 h-10 p-1"
                      />
                      <Input
                        value={config.secondaryColor}
                        onChange={(e) => handleColorChange('secondaryColor', e.target.value)}
                        placeholder="#1E40AF"
                        className="flex-1"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="accent-color">Cor de Destaque</Label>
                    <div className="flex items-center space-x-2">
                      <Input
                        id="accent-color"
                        type="color"
                        value={config.accentColor}
                        onChange={(e) => handleColorChange('accentColor', e.target.value)}
                        className="w-16 h-10 p-1"
                      />
                      <Input
                        value={config.accentColor}
                        onChange={(e) => handleColorChange('accentColor', e.target.value)}
                        placeholder="#10B981"
                        className="flex-1"
                      />
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm font-medium text-gray-700 mb-2">Preview das Cores:</p>
                    <div className="flex space-x-2">
                      <div 
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: config.primaryColor }}
                        title="Primária"
                      />
                      <div 
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: config.secondaryColor }}
                        title="Secundária"
                      />
                      <div 
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: config.accentColor }}
                        title="Destaque"
                      />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="advanced" className="space-y-4 mt-4">
                  <div>
                    <Label htmlFor="custom-domain">Domínio Personalizado</Label>
                    <Input
                      id="custom-domain"
                      value={config.customDomain || ''}
                      onChange={(e) => setConfig(prev => ({ ...prev, customDomain: e.target.value }))}
                      placeholder="app.suaempresa.com"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="login-bg">Fundo do Login (URL)</Label>
                    <Input
                      id="login-bg"
                      value={config.loginBackgroundUrl || ''}
                      onChange={(e) => setConfig(prev => ({ ...prev, loginBackgroundUrl: e.target.value }))}
                      placeholder="https://exemplo.com/background.jpg"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="custom-css">CSS Personalizado</Label>
                    <Textarea
                      id="custom-css"
                      value={config.customCss || ''}
                      onChange={(e) => setConfig(prev => ({ ...prev, customCss: e.target.value }))}
                      placeholder="/* Seu CSS personalizado aqui */"
                      className="h-32 font-mono text-sm"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Use com cuidado. CSS inválido pode quebrar a interface.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <Eye className="mr-2 h-5 w-5" />
                  Preview da Interface
                </CardTitle>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant={previewMode === 'desktop' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewMode('desktop')}
                  >
                    <Monitor className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={previewMode === 'tablet' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewMode('tablet')}
                  >
                    <Tablet className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={previewMode === 'mobile' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewMode('mobile')}
                  >
                    <Smartphone className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div 
                className={`mx-auto bg-white border rounded-lg overflow-hidden shadow-lg transition-all ${
                  previewMode === 'desktop' ? 'w-full h-96' :
                  previewMode === 'tablet' ? 'w-3/4 h-80' :
                  'w-1/2 h-96'
                }`}
              >
                {/* Mock Interface Preview */}
                <div 
                  className="h-12 flex items-center px-4 text-white"
                  style={{ backgroundColor: config.primaryColor }}
                >
                  <div className="flex items-center space-x-2">
                    {config.logoUrl ? (
                      <img src={config.logoUrl} alt="Logo" className="h-8 w-auto" />
                    ) : (
                      <div className="w-8 h-8 bg-white/20 rounded flex items-center justify-center">
                        <Globe className="h-4 w-4" />
                      </div>
                    )}
                    <span className="font-semibold">{config.companyName}</span>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="mb-4">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Dashboard</h2>
                    <p className="text-gray-600">Bem-vindo à plataforma {config.companyName}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-gray-900">128</div>
                      <div className="text-sm text-gray-600">Total Leads</div>
                    </div>
                    <div 
                      className="p-4 rounded-lg text-white"
                      style={{ backgroundColor: config.accentColor }}
                    >
                      <div className="text-2xl font-bold">45</div>
                      <div className="text-sm opacity-90">Convertidos</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Button 
                      className="w-full"
                      style={{ 
                        backgroundColor: config.primaryColor,
                        borderColor: config.primaryColor 
                      }}
                    >
                      Botão Primário
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      style={{ 
                        borderColor: config.secondaryColor,
                        color: config.secondaryColor 
                      }}
                    >
                      Botão Secundário
                    </Button>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 text-center">
                <Badge variant="secondary">
                  Preview em tempo real - {previewMode === 'desktop' ? 'Desktop' : 
                                           previewMode === 'tablet' ? 'Tablet' : 'Mobile'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}