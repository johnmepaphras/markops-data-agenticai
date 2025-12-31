import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { AlertTriangle, RefreshCw, WifiOff, ServerCrash, ShieldAlert, Bug } from "lucide-react";

interface ErrorStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: ReactNode;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  variant?: "default" | "destructive" | "warning";
  className?: string;
}

export function ErrorState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  variant = "default",
  className,
}: ErrorStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-16 px-4 text-center", className)}>
      {icon && (
        <div
          className={cn(
            "mb-4 p-4 rounded-full",
            variant === "destructive" && "bg-destructive/10",
            variant === "warning" && "bg-warning/10",
            variant === "default" && "bg-muted/50"
          )}
        >
          <div
            className={cn(
              variant === "destructive" && "text-destructive",
              variant === "warning" && "text-warning",
              variant === "default" && "text-muted-foreground"
            )}
          >
            {icon}
          </div>
        </div>
      )}
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-md mb-6">{description}</p>
      {(action || secondaryAction) && (
        <div className="flex flex-col sm:flex-row gap-3">
          {action && (
            <Button
              onClick={action.onClick}
              variant={variant === "destructive" ? "destructive" : "default"}
            >
              {action.icon}
              {action.label}
            </Button>
          )}
          {secondaryAction && (
            <Button variant="outline" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// Inline error banner
interface ErrorBannerProps {
  title: string;
  description?: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export function ErrorBanner({ title, description, onRetry, onDismiss, className }: ErrorBannerProps) {
  return (
    <Card className={cn("border-destructive/50 bg-destructive/5", className)}>
      <CardContent className="flex items-center gap-4 p-4">
        <div className="p-2 rounded-full bg-destructive/20">
          <AlertTriangle className="w-5 h-5 text-destructive" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-destructive">{title}</p>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        <div className="flex gap-2 shrink-0">
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RefreshCw className="w-4 h-4 mr-1" />
              Retry
            </Button>
          )}
          {onDismiss && (
            <Button variant="ghost" size="sm" onClick={onDismiss}>
              Dismiss
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Pre-configured error states
export function NetworkErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorState
      icon={<WifiOff className="w-8 h-8" />}
      title="Connection lost"
      description="We couldn't connect to the server. Please check your internet connection and try again."
      variant="warning"
      action={onRetry ? { label: "Try Again", onClick: onRetry, icon: <RefreshCw className="w-4 h-4 mr-2" /> } : undefined}
    />
  );
}

export function ServerErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorState
      icon={<ServerCrash className="w-8 h-8" />}
      title="Something went wrong"
      description="We're having trouble processing your request. Our team has been notified."
      variant="destructive"
      action={onRetry ? { label: "Retry", onClick: onRetry, icon: <RefreshCw className="w-4 h-4 mr-2" /> } : undefined}
      secondaryAction={{ label: "Contact Support", onClick: () => {} }}
    />
  );
}

export function PermissionErrorState() {
  return (
    <ErrorState
      icon={<ShieldAlert className="w-8 h-8" />}
      title="Access denied"
      description="You don't have permission to view this content. Contact your administrator for access."
      variant="warning"
    />
  );
}

export function DataLoadErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorState
      icon={<Bug className="w-8 h-8" />}
      title="Failed to load data"
      description="We couldn't load the requested data. This might be a temporary issue."
      action={onRetry ? { label: "Try Again", onClick: onRetry, icon: <RefreshCw className="w-4 h-4 mr-2" /> } : undefined}
    />
  );
}

// Toast-style error notification (use with sonner toast)
export function getErrorToastConfig(message: string) {
  return {
    description: message,
    action: {
      label: "Dismiss",
      onClick: () => {},
    },
  };
}
