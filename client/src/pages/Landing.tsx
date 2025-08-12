import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Users, Filter, Bot, Zap } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral to-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-primary mb-6" data-testid="text-hero-title">
              LeadPro
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto" data-testid="text-hero-subtitle">
              Plataforma de Prospecção e Automação com IA para transformar leads em negócios
            </p>
            <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
              <Button 
                size="lg"
                onClick={() => window.location.href = '/api/login'}
                className="bg-secondary hover:bg-secondary/90 text-white px-8 py-3"
                data-testid="button-login"
              >
                Começar Agora
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4" data-testid="text-features-title">
              Funcionalidades Principais
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto" data-testid="text-features-subtitle">
              Todas as ferramentas que você precisa para transformar prospecção em resultados
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-secondary transition-colors" data-testid="card-feature-maps">
              <CardContent className="p-6 text-center">
                <MapPin className="h-12 w-12 text-secondary mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-primary mb-2">Google Maps Integration</h3>
                <p className="text-gray-600">
                  Pesquise leads diretamente no Google Maps com filtros avançados e modelos salvos
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-secondary transition-colors" data-testid="card-feature-enrichment">
              <CardContent className="p-6 text-center">
                <Users className="h-12 w-12 text-accent mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-primary mb-2">Enriquecimento de Dados</h3>
                <p className="text-gray-600">
                  Colete informações completas de contato através de webscraping inteligente
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-secondary transition-colors" data-testid="card-feature-funnel">
              <CardContent className="p-6 text-center">
                <Filter className="h-12 w-12 text-secondary mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-primary mb-2">Funil de Vendas</h3>
                <p className="text-gray-600">
                  Gerencie seus leads com etapas personalizáveis e movimentação automática
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-secondary transition-colors" data-testid="card-feature-automation">
              <CardContent className="p-6 text-center">
                <Bot className="h-12 w-12 text-accent mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-primary mb-2">Automações com IA</h3>
                <p className="text-gray-600">
                  Crie fluxos inteligentes com gatilhos, ações e scripts personalizados por IA
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-secondary transition-colors" data-testid="card-feature-multichannel">
              <CardContent className="p-6 text-center">
                <Zap className="h-12 w-12 text-secondary mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-primary mb-2">Comunicação Multicanal</h3>
                <p className="text-gray-600">
                  WhatsApp, email, webhooks - todos os canais integrados em uma plataforma
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-secondary transition-colors" data-testid="card-feature-analytics">
              <CardContent className="p-6 text-center">
                <Filter className="h-12 w-12 text-accent mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-primary mb-2">Relatórios e Métricas</h3>
                <p className="text-gray-600">
                  Acompanhe performance e otimize suas estratégias com dados em tempo real
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 bg-primary">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4" data-testid="text-cta-title">
            Pronto para Revolucionar sua Prospecção?
          </h2>
          <p className="text-xl text-gray-300 mb-8" data-testid="text-cta-subtitle">
            Junte-se a centenas de empresas que já transformaram seus resultados com o LeadPro
          </p>
          <Button 
            size="lg"
            onClick={() => window.location.href = '/api/login'}
            className="bg-secondary hover:bg-secondary/90 text-white px-8 py-3"
            data-testid="button-cta-login"
          >
            Começar Gratuitamente
          </Button>
        </div>
      </div>
    </div>
  );
}
