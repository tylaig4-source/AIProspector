
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Upload,
  Eye,
  Save,
  RotateCcw,
  Palette
} from "lucide-react";
import { WhitelabelConfig } from "@shared/schema";

export default function AdminWhiteLabelPage() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [config, setConfig] = useState<WhitelabelConfig>({
    id: '',
    companyName: 'LeadPro',
    logoUrl: null,
    primaryColor: '#3B82F6',
    secondaryColor: '#1E40AF',
    accentColor: '#10B981',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadWhitelabelConfig();
    }
  }, [isAuthenticated, user]);

  const loadWhitelabelConfig = async () => {
    try {
      const response = await fetch('/api/admin/whitelabel', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setConfig(data);
      }
      setIsLoaded(true);
    } catch (error) {
      console.error('Error loading whitelabel config:', error);
      setIsLoaded(true);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/api/admin/whitelabel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(config),
      });

      if (response.ok) {
        const updatedConfig = await response.json();
        setConfig(updatedConfig);
        toast({
          title: "Configuração Salva",
          description: "As configurações de white label foram atualizadas com sucesso.",
        });
      } else {
        throw new Error('Failed to save configuration');
      }
    } catch (error) {
      console.error('Error saving whitelabel config:', error);
      toast({
        title: "Erro ao Salvar",
        description: "Não foi possível salvar as configurações.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setConfig({
      ...config,
      companyName: 'LeadPro',
      logoUrl: null,
      primaryColor: '#3B82F6',
      secondaryColor: '#1E40AF',
      accentColor: '#10B981',
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // In a real implementation, you would upload to a file storage service
    // For now, we'll use a placeholder URL
    const reader = new FileReader();
    reader.onload = (e) => {
      setConfig({
        ...config,
        logoUrl: e.target?.result as string,
      });
    };
    reader.readAsDataURL(file);
  };

  if (isLoading || !isLoaded) {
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Configuração White Label
        </h1>
        <p className="text-gray-600">
          Personalize a marca, cores e logo da sua plataforma
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Configuration Form */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Palette className="mr-2 h-5 w-5" />
                Identidade da Marca
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="companyName">Nome da Empresa</Label>
                <Input
                  id="companyName"
                  value={config.companyName}
                  onChange={(e) => setConfig({...config, companyName: e.target.value})}
                  placeholder="Digite o nome da sua empresa"
                />
              </div>

              <div>
                <Label htmlFor="logoUpload">Logo da Empresa</Label>
                <div className="mt-2">
                  <div className="flex items-center space-x-4">
                    {config.logoUrl && (
                      <img 
                        src={config.logoUrl} 
                        alt="Logo preview" 
                        className="w-16 h-16 object-contain border rounded"
                      />
                    )}
                    <div>
                      <input
                        id="logoUpload"
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <Button
                        variant="outline"
                        onClick={() => document.getElementById('logoUpload')?.click()}
                      >
                        <Upload className="mr-2 h-4 w-4" />
                        {config.logoUrl ? 'Alterar Logo' : 'Upload Logo'}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cores da Interface</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="primaryColor">Cor Primária</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Input
                      id="primaryColor"
                      type="color"
                      value={config.primaryColor}
                      onChange={(e) => setConfig({...config, primaryColor: e.target.value})}
                      className="w-12 h-10 p-1 border rounded cursor-pointer"
                    />
                    <Input
                      value={config.primaryColor}
                      onChange={(e) => setConfig({...config, primaryColor: e.target.value})}
                      placeholder="#3B82F6"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="secondaryColor">Cor Secundária</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Input
                      id="secondaryColor"
                      type="color"
                      value={config.secondaryColor}
                      onChange={(e) => setConfig({...config, secondaryColor: e.target.value})}
                      className="w-12 h-10 p-1 border rounded cursor-pointer"
                    />
                    <Input
                      value={config.secondaryColor}
                      onChange={(e) => setConfig({...config, secondaryColor: e.target.value})}
                      placeholder="#1E40AF"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="accentColor">Cor de Destaque</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Input
                      id="accentColor"
                      type="color"
                      value={config.accentColor}
                      onChange={(e) => setConfig({...config, accentColor: e.target.value})}
                      className="w-12 h-10 p-1 border rounded cursor-pointer"
                    />
                    <Input
                      value={config.accentColor}
                      onChange={(e) => setConfig({...config, accentColor: e.target.value})}
                      placeholder="#10B981"
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex space-x-4">
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? 'Salvando...' : 'Salvar Configurações'}
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Resetar
            </Button>
          </div>
        </div>

        {/* Preview */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Eye className="mr-2 h-5 w-5" />
                Pré-visualização
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                className="border rounded-lg p-6 space-y-4"
                style={{
                  '--primary': config.primaryColor,
                  '--secondary': config.secondaryColor,
                  '--accent': config.accentColor,
                } as React.CSSProperties}
              >
                {/* Mock Header */}
                <div className="flex items-center justify-between p-4 rounded" 
                     style={{ backgroundColor: config.primaryColor }}>
                  <div className="flex items-center space-x-3">
                    {config.logoUrl ? (
                      <img src={config.logoUrl} alt="Logo" className="h-8 w-8 object-contain" />
                    ) : (
                      <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
                        <span className="text-sm font-bold" style={{ color: config.primaryColor }}>
                          {config.companyName.charAt(0)}
                        </span>
                      </div>
                    )}
                    <span className="text-white font-semibold">{config.companyName}</span>
                  </div>
                  <div className="text-white text-sm">Dashboard</div>
                </div>

                {/* Mock Buttons */}
                <div className="space-y-2">
                  <button 
                    className="w-full p-3 rounded text-white font-medium"
                    style={{ backgroundColor: config.primaryColor }}
                  >
                    Botão Primário
                  </button>
                  <button 
                    className="w-full p-3 rounded text-white font-medium"
                    style={{ backgroundColor: config.secondaryColor }}
                  >
                    Botão Secundário
                  </button>
                  <button 
                    className="w-full p-3 rounded text-white font-medium"
                    style={{ backgroundColor: config.accentColor }}
                  >
                    Botão de Destaque
                  </button>
                </div>

                {/* Mock Card */}
                <div className="border rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: config.accentColor }}
                    ></div>
                    <span className="font-medium">Card de Exemplo</span>
                  </div>
                  <p className="text-gray-600 text-sm">
                    Este é um exemplo de como os cards aparecerão com suas cores personalizadas.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
