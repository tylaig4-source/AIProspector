import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";

export default function TopBar() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) return null;

  const displayName = (user as any)?.firstName && (user as any)?.lastName 
    ? `${(user as any).firstName} ${(user as any).lastName}`
    : (user as any)?.email || 'Usuário';

  return (
    <header className="bg-white shadow-sm border-b border-gray-200" data-testid="topbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <h2 className="text-xl font-semibold text-gray-900" data-testid="text-page-title">
              Dashboard
            </h2>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full" data-testid="status-google-maps"></div>
              <span className="text-sm text-gray-600" data-testid="text-google-maps-status">
                Google Maps Conectado
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="sm" data-testid="button-notifications">
                <Bell className="h-4 w-4 text-gray-400" />
              </Button>
              <div className="flex items-center space-x-2">
                {(user as any)?.profileImageUrl ? (
                  <img 
                    className="h-8 w-8 rounded-full object-cover" 
                    src={(user as any).profileImageUrl}
                    alt="Profile"
                    data-testid="img-profile"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center" data-testid="img-profile-placeholder">
                    <span className="text-sm font-medium text-gray-600">
                      {displayName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <span className="text-sm font-medium text-gray-700" data-testid="text-username">
                  {displayName}
                </span>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => window.location.href = '/api/logout'}
                data-testid="button-logout"
              >
                Sair
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
