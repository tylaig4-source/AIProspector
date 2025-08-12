
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Check,
  X,
  Star,
  Zap,
  Crown,
  CreditCard
} from "lucide-react";
import { SubscriptionPlan, UserSubscription } from "@shared/schema";

export default function PlansPage() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadPlansAndSubscription();
    }
  }, [isAuthenticated, user]);

  const loadPlansAndSubscription = async () => {
    try {
      const [plansResponse, subscriptionResponse] = await Promise.all([
        fetch('/api/plans', { credentials: 'include' }),
        fetch('/api/subscription', { credentials: 'include' })
      ]);

      if (plansResponse.ok) {
        const plansData = await plansResponse.json();
        setPlans(plansData);
      }

      if (subscriptionResponse.ok) {
        const subscriptionData = await subscriptionResponse.json();
        setCurrentSubscription(subscriptionData);
      }
    } catch (error) {
      console.error('Error loading plans and subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = async (planId: string) => {
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ planId }),
      });

      if (response.ok) {
        const data = await response.json();
        // Redirect to Asaas checkout
        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
        }
      } else {
        throw new Error('Failed to create checkout');
      }
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast({
        title: "Erro no Checkout",
        description: "Não foi possível processar a solicitação.",
        variant: "destructive",
      });
    }
  };

  const getPlanIcon = (planName: string) => {
    const name = planName.toLowerCase();
    if (name.includes('starter') || name.includes('básico')) {
      return <Star className="h-6 w-6" />;
    } else if (name.includes('pro') || name.includes('profissional')) {
      return <Zap className="h-6 w-6" />;
    } else if (name.includes('enterprise') || name.includes('empresarial')) {
      return <Crown className="h-6 w-6" />;
    }
    return <Star className="h-6 w-6" />;
  };

  const formatPrice = (price: number, interval: string) => {
    const formattedPrice = price.toFixed(2).replace('.', ',');
    const intervalText = interval === 'monthly' ? '/mês' : '/ano';
    return `R$ ${formattedPrice}${intervalText}`;
  };

  const isCurrentPlan = (planId: string) => {
    return currentSubscription?.planId === planId;
  };

  if (isLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-96 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Escolha o Plano Ideal para Você
        </h1>
        <p className="text-lg text-gray-600 max-w-3xl mx-auto">
          Potencialize suas vendas com nossas ferramentas de prospecção e automação. 
          Escolha o plano que melhor atende às suas necessidades.
        </p>
      </div>

      {currentSubscription && (
        <div className="mb-8">
          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Check className="h-5 w-5 text-green-600" />
                  <span className="text-green-800 font-medium">
                    Plano Atual: {plans.find(p => p.id === currentSubscription.planId)?.name}
                  </span>
                </div>
                <Badge variant="outline" className="border-green-600 text-green-600">
                  {currentSubscription.status === 'active' ? 'Ativo' : currentSubscription.status}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan, index) => {
          const isPopular = index === 1; // Middle plan is popular
          const isCurrent = isCurrentPlan(plan.id);
          
          return (
            <Card 
              key={plan.id} 
              className={`relative ${
                isPopular 
                  ? 'border-blue-500 shadow-lg scale-105' 
                  : 'border-gray-200'
              } ${
                isCurrent ? 'ring-2 ring-green-500' : ''
              }`}
            >
              {isPopular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-blue-500 text-white">
                    Mais Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                <div className="flex justify-center mb-4">
                  <div className={`p-3 rounded-full ${
                    isPopular ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {getPlanIcon(plan.name)}
                  </div>
                </div>
                <CardTitle className="text-xl mb-2">{plan.name}</CardTitle>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {formatPrice(parseFloat(plan.price), plan.billingInterval)}
                </div>
                <p className="text-sm text-gray-600">{plan.description}</p>
              </CardHeader>

              <CardContent>
                <div className="space-y-4 mb-6">
                  {/* Features */}
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-sm">
                        {plan.maxLeads === -1 ? 'Leads ilimitados' : `${plan.maxLeads} leads`}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-sm">
                        {plan.maxSearches === -1 ? 'Buscas ilimitadas' : `${plan.maxSearches} buscas/mês`}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-sm">
                        {plan.maxEnrichments === -1 ? 'Enriquecimentos ilimitados' : `${plan.maxEnrichments} enriquecimentos/mês`}
                      </span>
                    </div>

                    <div className="flex items-center space-x-3">
                      {plan.hasGoogleMapsIntegration ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <X className="h-4 w-4 text-gray-400" />
                      )}
                      <span className={`text-sm ${
                        plan.hasGoogleMapsIntegration ? 'text-gray-900' : 'text-gray-400'
                      }`}>
                        Integração Google Maps
                      </span>
                    </div>

                    <div className="flex items-center space-x-3">
                      {plan.hasWhatsappIntegration ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <X className="h-4 w-4 text-gray-400" />
                      )}
                      <span className={`text-sm ${
                        plan.hasWhatsappIntegration ? 'text-gray-900' : 'text-gray-400'
                      }`}>
                        Integração WhatsApp
                      </span>
                    </div>

                    <div className="flex items-center space-x-3">
                      {plan.hasAiFeatures ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <X className="h-4 w-4 text-gray-400" />
                      )}
                      <span className={`text-sm ${
                        plan.hasAiFeatures ? 'text-gray-900' : 'text-gray-400'
                      }`}>
                        Recursos de IA
                      </span>
                    </div>

                    <div className="flex items-center space-x-3">
                      {plan.hasApiAccess ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <X className="h-4 w-4 text-gray-400" />
                      )}
                      <span className={`text-sm ${
                        plan.hasApiAccess ? 'text-gray-900' : 'text-gray-400'
                      }`}>
                        Acesso à API
                      </span>
                    </div>

                    <div className="flex items-center space-x-3">
                      {plan.hasCustomBranding ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <X className="h-4 w-4 text-gray-400" />
                      )}
                      <span className={`text-sm ${
                        plan.hasCustomBranding ? 'text-gray-900' : 'text-gray-400'
                      }`}>
                        Marca personalizada
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  className={`w-full ${
                    isPopular 
                      ? 'bg-blue-600 hover:bg-blue-700' 
                      : isCurrent 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : ''
                  }`}
                  variant={isPopular ? 'default' : isCurrent ? 'default' : 'outline'}
                  onClick={() => !isCurrent && handleSelectPlan(plan.id)}
                  disabled={isCurrent}
                >
                  <CreditCard className="mr-2 h-4 w-4" />
                  {isCurrent ? 'Plano Atual' : 'Escolher Plano'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="text-center mt-12">
        <p className="text-gray-600 mb-4">
          Precisa de um plano personalizado para sua empresa?
        </p>
        <Button variant="outline">
          Falar com Vendas
        </Button>
      </div>
    </div>
  );
}
