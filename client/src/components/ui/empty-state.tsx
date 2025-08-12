import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className
}: EmptyStateProps) {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center py-12 px-4 text-center",
      className
    )}>
      <div className="mb-6">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <Icon className="h-10 w-10 text-muted-foreground" />
        </div>
      </div>
      
      <h3 className="mb-2 text-lg font-semibold text-foreground">
        {title}
      </h3>
      
      <p className="mb-6 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
      
      {action && (
        <Button onClick={action.onClick} className="button-press">
          {action.label}
        </Button>
      )}
    </div>
  );
}

interface EmptyStateCardProps extends EmptyStateProps {
  features?: string[];
}

export function EmptyStateCard({
  icon: Icon,
  title,
  description,
  action,
  features,
  className
}: EmptyStateCardProps) {
  return (
    <div className={cn(
      "rounded-lg border border-border bg-white p-8",
      className
    )}>
      <EmptyState
        icon={Icon}
        title={title}
        description={description}
        action={action}
      />
      
      {features && features.length > 0 && (
        <div className="mt-6 space-y-2">
          {features.map((feature, index) => (
            <div key={index} className="text-sm text-muted-foreground">
              • {feature}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}