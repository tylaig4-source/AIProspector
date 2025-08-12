import { Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  MapPin,
  Users,
  Filter,
  Bot,
  MessageCircle,
  Webhook,
  Settings,
  CreditCard,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const baseNavigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Pesquisa Google Maps', href: '/google-maps', icon: MapPin },
  { name: 'Leads', href: '/leads', icon: Users },
  { name: 'Funil de Vendas', href: '/funnel', icon: Filter },
  { name: 'Automações', href: '/automations', icon: Bot },
  { name: 'Chats', href: '/chats', icon: MessageCircle },
  { name: 'Webhooks', href: '/webhooks', icon: Webhook },
  { name: 'Configurações', href: '/settings', icon: Settings },
  { name: 'Planos', href: '/plans', icon: CreditCard },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [whitelabelConfig, setWhitelabelConfig] = useState({
    companyName: 'LeadPro',
    primaryColor: '#3B82F6'
  });

  useEffect(() => {
    checkAdminStatus();
    loadWhitelabelConfig();
  }, [user]);

  const checkAdminStatus = async () => {
    try {
      const response = await fetch('/api/admin/check', {
        credentials: 'include'
      });
      if (response.ok) {
        setIsAdmin(true);
      }
    } catch (error) {
      // User is not admin, ignore error
    }
  };

  const loadWhitelabelConfig = async () => {
    try {
      const response = await fetch('/api/admin/whitelabel', {
        credentials: 'include'
      });
      if (response.ok) {
        const config = await response.json();
        setWhitelabelConfig(config);
      }
    } catch (error) {
      // Use default config
    }
  };

  const navigation = [
    ...baseNavigation,
    ...(isAdmin ? [{ name: 'Admin', href: '/admin', icon: Shield }] : [])
  ];

  return (
    <div 
      className="w-64 text-white shadow-xl" 
      style={{ backgroundColor: whitelabelConfig.primaryColor }}
      data-testid="sidebar"
    >
      <div className="p-6">
        <h1 className="text-xl font-bold text-white" data-testid="text-logo">
          {whitelabelConfig.companyName}
        </h1>
        <p className="text-gray-300 text-sm mt-1" data-testid="text-tagline">Prospecção com IA</p>
      </div>

      <nav className="mt-6">
        <div className="px-4 space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center px-3 py-2 rounded-lg transition-colors",
                  isActive
                    ? "bg-secondary text-white"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                )}
                data-testid={`link-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {item.name}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}