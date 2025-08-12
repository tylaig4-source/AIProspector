import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useOnboarding } from "@/hooks/useOnboarding";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import GoogleMapsSearch from "@/pages/GoogleMapsSearch";
import Leads from "@/pages/Leads";
import Funnel from "@/pages/Funnel";
import Automations from "@/pages/Automations";
import Chats from "@/pages/Chats";
import Webhooks from "@/pages/Webhooks";
import Settings from "@/pages/Settings";
import Plans from "@/pages/Plans";
import Admin from "@/pages/Admin";
import AdminWhiteLabel from "@/pages/AdminWhiteLabel";
import Onboarding from "@/pages/Onboarding";
import Layout from "@/components/Layout";

function Router() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { hasCompletedOnboarding, isLoading: onboardingLoading } = useOnboarding();

  if (authLoading || onboardingLoading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-neutral">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : !hasCompletedOnboarding ? (
        <Route path="*" component={Onboarding} />
      ) : (
        <Layout>
          <Route path="/" component={Dashboard} />
          <Route path="/google-maps" component={GoogleMapsSearch} />
          <Route path="/leads" component={Leads} />
          <Route path="/funnel" component={Funnel} />
          <Route path="/automations" component={Automations} />
          <Route path="/chats" component={Chats} />
          <Route path="/webhooks" component={Webhooks} />
          <Route path="/settings" component={Settings} />
          <Route path="/plans" component={Plans} />
          <Route path="/admin" component={Admin} />
          <Route path="/admin/whitelabel" component={AdminWhiteLabel} />
        </Layout>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;