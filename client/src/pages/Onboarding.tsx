import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useOnboarding } from "@/hooks/useOnboarding";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft, 
  MapPin, 
  Users, 
  Bot, 
  MessageCircle,
  Zap,
  Target,
  Globe,
  Key
} from "lucide-react";

const ONBOARDING_STEPS = [
  {
    id: 'welcome',
    title: 'Bem-vindo ao LeadPro',
    description: 'Sua plataforma completa de prospecção com IA'
  },
  {
    id: 'overview',
    title: 'Como Funciona',
    description: 'Entenda o fluxo completo da plataforma'
  },
  {
    id: 'setup-gmaps',
    title: 'Configure o Google Maps',
    description: 'Conecte sua API para buscar leads'
  },
  {
    id: 'setup-ai',
    title: 'Configure a IA',
    description: 'Personalize abordagens automáticas'
  },
  {
    id: 'first-search',
    title: 'Primeira Busca',
    description: 'Vamos encontrar seus primeiros leads'
  },
  {
    id: 'complete',
    title: 'Tudo Pronto!',
    description: 'Sua conta está configurada'
  }
];

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { completeOnboarding: completeOnboardingHook } = useOnboarding();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    gmapsKey: '',
    openaiKey: '',
    businessType: '',
    targetAudience: ''
  });

  const currentStepData = ONBOARDING_STEPS[currentStep];
  const progress = ((currentStep + 1) / ONBOARDING_STEPS.length) * 100;

  const nextStep = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const completeOnboarding = () => {
    // Use the hook function to properly update state and localStorage
    completeOnboardingHook();
    setLocation('/');
  };

  const renderStepContent = () => {
    switch (ONBOARDING_STEPS[currentStep].id) {
      case 'welcome':
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
              <Target className="w-10 h-10 text-blue-600" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Bem-vindo ao LeadPro
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                A plataforma all-in-one que vai revolucionar sua prospecção. 
                Encontre leads no Google Maps, enriqueça dados automaticamente e 
                converta mais com automações inteligentes.
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              <div className="text-center">
                <MapPin className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <p className="text-sm font-medium">Google Maps</p>
              </div>
              <div className="text-center">
                <Users className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <p className="text-sm font-medium">Enriquecimento</p>
              </div>
              <div className="text-center">
                <Bot className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <p className="text-sm font-medium">IA Personalizada</p>
              </div>
              <div className="text-center">
                <Zap className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                <p className="text-sm font-medium">Automações</p>
              </div>
            </div>
          </div>
        );

      case 'overview':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Como o LeadPro Funciona
              </h2>
              <p className="text-gray-600">
                Um fluxo simples e poderoso para encontrar e converter leads
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-4 p-4 bg-blue-50 rounded-lg">
                <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  1
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Busca Inteligente</h3>
                  <p className="text-gray-600 text-sm">
                    Encontre leads no Google Maps com filtros avançados e salve modelos de busca
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4 p-4 bg-green-50 rounded-lg">
                <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  2
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Enriquecimento Automático</h3>
                  <p className="text-gray-600 text-sm">
                    Colete dados completos: telefone, email, site, redes sociais automaticamente
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4 p-4 bg-purple-50 rounded-lg">
                <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  3
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">IA Personalizada</h3>
                  <p className="text-gray-600 text-sm">
                    A IA cria abordagens personalizadas para cada lead baseada nos dados coletados
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4 p-4 bg-orange-50 rounded-lg">
                <div className="w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  4
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Automações Multicanal</h3>
                  <p className="text-gray-600 text-sm">
                    Execute fluxos automáticos via WhatsApp, email, webhooks com lógica condicional
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'setup-gmaps':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Globe className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Configure o Google Maps API
              </h2>
              <p className="text-gray-600">
                Necessário para buscar leads no Google Maps com filtros avançados
              </p>
            </div>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <Label htmlFor="gmapsKey">Google Maps API Key</Label>
                  <Input
                    id="gmapsKey"
                    type="password"
                    placeholder="AIzaSy..."
                    value={formData.gmapsKey}
                    onChange={(e) => setFormData({...formData, gmapsKey: e.target.value})}
                    data-testid="input-gmaps-key"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    <a href="https://developers.google.com/maps/documentation/javascript/get-api-key" 
                       target="_blank" 
                       className="text-blue-600 hover:underline">
                      Como obter uma chave API do Google Maps
                    </a>
                  </p>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">O que você poderá fazer:</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Buscar empresas por categoria e localização</li>
                    <li>• Filtrar por avaliação e número de reviews</li>
                    <li>• Salvar modelos de busca frequentes</li>
                    <li>• Coletar dados completos automaticamente</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'setup-ai':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Bot className="w-16 h-16 text-purple-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Configure a IA Personalizada
              </h2>
              <p className="text-gray-600">
                A IA criará abordagens únicas para cada lead baseada nos dados coletados
              </p>
            </div>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <Label htmlFor="openaiKey">OpenAI API Key</Label>
                  <Input
                    id="openaiKey"
                    type="password"
                    placeholder="sk-..."
                    value={formData.openaiKey}
                    onChange={(e) => setFormData({...formData, openaiKey: e.target.value})}
                    data-testid="input-openai-key"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    <a href="https://platform.openai.com/api-keys" 
                       target="_blank" 
                       className="text-blue-600 hover:underline">
                      Como obter uma chave API da OpenAI
                    </a>
                  </p>
                </div>

                <div>
                  <Label htmlFor="businessType">Tipo do seu negócio</Label>
                  <Input
                    id="businessType"
                    placeholder="Ex: Agência de Marketing Digital"
                    value={formData.businessType}
                    onChange={(e) => setFormData({...formData, businessType: e.target.value})}
                    data-testid="input-business-type"
                  />
                </div>

                <div>
                  <Label htmlFor="targetAudience">Público-alvo</Label>
                  <Textarea
                    id="targetAudience"
                    placeholder="Ex: Pequenas e médias empresas que precisam aumentar sua presença digital..."
                    value={formData.targetAudience}
                    onChange={(e) => setFormData({...formData, targetAudience: e.target.value})}
                    data-testid="textarea-target-audience"
                  />
                </div>

                <div className="bg-purple-50 p-4 rounded-lg">
                  <h4 className="font-medium text-purple-900 mb-2">A IA personalizada fará:</h4>
                  <ul className="text-sm text-purple-800 space-y-1">
                    <li>• Análise do perfil de cada lead</li>
                    <li>• Scripts personalizados por canal</li>
                    <li>• Sugestões de abordagem por etapa do funil</li>
                    <li>• Respostas inteligentes em conversas</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'first-search':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <Target className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Pronto para Começar!
              </h2>
              <p className="text-gray-600">
                Suas configurações estão salvas. Vamos fazer sua primeira busca de leads.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <MapPin className="w-5 h-5 mr-2 text-blue-600" />
                    Google Maps
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Busque leads por categoria e localização com filtros avançados
                  </p>
                  <Badge variant="secondary" className="text-green-600 bg-green-100">
                    {formData.gmapsKey ? 'Configurado' : 'Pendente'}
                  </Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Bot className="w-5 h-5 mr-2 text-purple-600" />
                    IA Personalizada
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Abordagens únicas geradas automaticamente para cada lead
                  </p>
                  <Badge variant="secondary" className="text-green-600 bg-green-100">
                    {formData.openaiKey ? 'Configurado' : 'Pendente'}
                  </Badge>
                </CardContent>
              </Card>
            </div>

            <div className="bg-green-50 p-6 rounded-lg text-center">
              <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h3 className="font-semibold text-green-900 mb-2">Configuração Completa!</h3>
              <p className="text-green-700 text-sm">
                Sua conta está pronta. Clique em "Começar" para ir ao dashboard e fazer sua primeira busca.
              </p>
            </div>
          </div>
        );

      case 'complete':
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Tudo Pronto!
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
                Sua conta LeadPro está configurada e pronta para usar. 
                Comece prospectando leads de forma inteligente e automatizada.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <MapPin className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <h4 className="font-medium text-blue-900">Busque no Maps</h4>
                <p className="text-sm text-blue-700">Encontre leads qualificados</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <Users className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <h4 className="font-medium text-green-900">Gerencie Funil</h4>
                <p className="text-sm text-green-700">Organize suas oportunidades</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <Zap className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <h4 className="font-medium text-purple-900">Automatize</h4>
                <p className="text-sm text-purple-700">Configure fluxos inteligentes</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50" data-testid="page-onboarding">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Target className="w-8 h-8 text-blue-600 mr-2" />
            <span className="text-2xl font-bold text-gray-900">LeadPro</span>
          </div>
          <Progress value={progress} className="w-64 mx-auto" data-testid="progress-onboarding" />
          <p className="text-sm text-gray-600 mt-2">
            Etapa {currentStep + 1} de {ONBOARDING_STEPS.length}
          </p>
        </div>

        {/* Content */}
        <Card className="mb-8">
          <CardContent className="p-8">
            {renderStepContent()}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 0}
            data-testid="button-prev"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Anterior
          </Button>

          <div className="flex space-x-2">
            {ONBOARDING_STEPS.map((_, index) => (
              <div
                key={index}
                className={`w-3 h-3 rounded-full ${
                  index <= currentStep ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>

          {currentStep === ONBOARDING_STEPS.length - 1 ? (
            <Button onClick={completeOnboarding} data-testid="button-complete">
              Começar
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={nextStep} data-testid="button-next">
              Próximo
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>

        {/* Skip Option */}
        <div className="text-center mt-6">
          <button
            onClick={completeOnboarding}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
            data-testid="button-skip"
          >
            Pular apresentação
          </button>
        </div>
      </div>
    </div>
  );
}