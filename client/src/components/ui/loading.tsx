import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function LoadingSpinner({ size = "md", className }: LoadingSpinnerProps) {
  return (
    <div
      className={cn(
        "animate-spin rounded-full border-2 border-muted border-t-primary",
        {
          "h-4 w-4": size === "sm",
          "h-6 w-6": size === "md",
          "h-8 w-8": size === "lg",
        },
        className
      )}
    />
  );
}

interface LoadingSkeletonProps {
  className?: string;
  lines?: number;
}

export function LoadingSkeleton({ className, lines = 1 }: LoadingSkeletonProps) {
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 bg-muted rounded skeleton"
          style={{ width: `${Math.random() * 40 + 60}%` }}
        />
      ))}
    </div>
  );
}

interface LoadingCardProps {
  className?: string;
}

export function LoadingCard({ className }: LoadingCardProps) {
  return (
    <div className={cn("p-6 bg-white rounded-lg border border-border", className)}>
      <div className="space-y-4">
        <div className="h-6 bg-muted rounded skeleton w-3/4" />
        <div className="h-4 bg-muted rounded skeleton w-1/2" />
        <div className="space-y-2">
          <div className="h-4 bg-muted rounded skeleton" />
          <div className="h-4 bg-muted rounded skeleton w-5/6" />
        </div>
        <div className="flex space-x-2">
          <div className="h-8 bg-muted rounded skeleton w-20" />
          <div className="h-8 bg-muted rounded skeleton w-16" />
        </div>
      </div>
    </div>
  );
}

interface LoadingPageProps {
  title?: string;
  subtitle?: string;
}

export function LoadingPage({ title = "Loading", subtitle }: LoadingPageProps) {
  return (
    <div className="container-padding">
      <div className="page-header">
        <div>
          <div className="h-8 bg-muted rounded skeleton w-64 mb-2" />
          {subtitle && <div className="h-4 bg-muted rounded skeleton w-48" />}
        </div>
        <div className="h-10 bg-muted rounded skeleton w-32" />
      </div>
      
      <div className="stats-grid mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="p-4 bg-white rounded-lg border border-border">
            <div className="flex items-center space-x-4">
              <div className="h-8 w-8 bg-muted rounded skeleton" />
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded skeleton w-20" />
                <div className="h-6 bg-muted rounded skeleton w-12" />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="grid gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <LoadingCard key={i} />
        ))}
      </div>
    </div>
  );
}