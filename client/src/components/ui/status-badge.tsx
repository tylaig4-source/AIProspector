import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type StatusType = 
  | 'online' 
  | 'offline' 
  | 'busy' 
  | 'away' 
  | 'pending' 
  | 'processing' 
  | 'completed' 
  | 'failed'
  | 'active'
  | 'inactive';

interface StatusBadgeProps {
  status: StatusType;
  showDot?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export function StatusBadge({ 
  status, 
  showDot = true, 
  className, 
  children 
}: StatusBadgeProps) {
  const getStatusConfig = (status: StatusType) => {
    switch (status) {
      case 'online':
      case 'active':
      case 'completed':
        return {
          variant: 'default' as const,
          dotColor: 'bg-green-500',
          label: children || (status === 'online' ? 'Online' : status === 'active' ? 'Ativo' : 'Concluído')
        };
      case 'offline':
      case 'inactive':
        return {
          variant: 'secondary' as const,
          dotColor: 'bg-gray-400',
          label: children || (status === 'offline' ? 'Offline' : 'Inativo')
        };
      case 'busy':
      case 'failed':
        return {
          variant: 'destructive' as const,
          dotColor: 'bg-red-500',
          label: children || (status === 'busy' ? 'Ocupado' : 'Falha')
        };
      case 'away':
      case 'pending':
        return {
          variant: 'outline' as const,
          dotColor: 'bg-yellow-500',
          label: children || (status === 'away' ? 'Ausente' : 'Pendente')
        };
      case 'processing':
        return {
          variant: 'secondary' as const,
          dotColor: 'bg-blue-500',
          label: children || 'Processando'
        };
      default:
        return {
          variant: 'outline' as const,
          dotColor: 'bg-gray-400',
          label: children || status
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <Badge variant={config.variant} className={cn("flex items-center gap-1", className)}>
      {showDot && (
        <div className={cn("status-dot", config.dotColor)} />
      )}
      {config.label}
    </Badge>
  );
}

interface StatusIndicatorProps {
  status: StatusType;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function StatusIndicator({ 
  status, 
  size = 'md', 
  className 
}: StatusIndicatorProps) {
  const getStatusColor = (status: StatusType) => {
    switch (status) {
      case 'online':
      case 'active':
      case 'completed':
        return 'status-online';
      case 'offline':
      case 'inactive':
        return 'status-offline';
      case 'busy':
      case 'failed':
        return 'status-busy';
      case 'away':
      case 'pending':
      case 'processing':
        return 'status-away';
      default:
        return 'status-offline';
    }
  };

  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4'
  };

  return (
    <div 
      className={cn(
        'rounded-full border-2 border-white',
        sizeClasses[size],
        getStatusColor(status),
        className
      )}
    />
  );
}