import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  Users,
  Calendar,
  FileText,
  Bell,
  MessageSquare,
  Plug,
  Settings,
  Plus,
  RefreshCw,
  Search,
  FolderOpen,
  Inbox,
  Zap,
} from "lucide-react";

interface EmptyStateProps {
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
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-16 px-4 text-center", className)}>
      {icon && (
        <div className="mb-4 p-4 rounded-full bg-muted/50">
          <div className="text-muted-foreground">{icon}</div>
        </div>
      )}
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-md mb-6">{description}</p>
      {(action || secondaryAction) && (
        <div className="flex flex-col sm:flex-row gap-3">
          {action && (
            <Button onClick={action.onClick}>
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

// Pre-configured empty states for common scenarios
export function NoCampaignsEmptyState({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={<BarChart3 className="w-8 h-8" />}
      title="No campaigns yet"
      description="Get started by connecting your ad platforms and creating your first campaign to track performance."
      action={
        onAction
          ? { label: "Connect Platform", onClick: onAction, icon: <Plus className="w-4 h-4 mr-2" /> }
          : undefined
      }
      secondaryAction={{ label: "Learn More", onClick: () => {} }}
    />
  );
}

export function NoLeadsEmptyState({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={<Users className="w-8 h-8" />}
      title="No leads found"
      description="Leads will appear here once they come in from your campaigns. Make sure your tracking is set up correctly."
      action={
        onAction
          ? { label: "Import Leads", onClick: onAction, icon: <Plus className="w-4 h-4 mr-2" /> }
          : undefined
      }
    />
  );
}

export function NoAlertsEmptyState() {
  return (
    <EmptyState
      icon={<Bell className="w-8 h-8" />}
      title="All caught up!"
      description="You have no active alerts. We'll notify you when something needs your attention."
    />
  );
}

export function NoReportsEmptyState({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={<FileText className="w-8 h-8" />}
      title="No reports generated yet"
      description="Generate your first report to get insights on your marketing performance."
      action={
        onAction
          ? { label: "Generate Report", onClick: onAction, icon: <Zap className="w-4 h-4 mr-2" /> }
          : undefined
      }
    />
  );
}

export function NoScheduledPostsEmptyState({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={<Calendar className="w-8 h-8" />}
      title="No posts scheduled"
      description="Plan your social media content by scheduling posts in advance."
      action={
        onAction
          ? { label: "Schedule Post", onClick: onAction, icon: <Plus className="w-4 h-4 mr-2" /> }
          : undefined
      }
    />
  );
}

export function NoConversationsEmptyState() {
  return (
    <EmptyState
      icon={<MessageSquare className="w-8 h-8" />}
      title="Start a conversation"
      description="Ask me anything about your campaigns, leads, budgets, or get insights on your marketing performance."
    />
  );
}

export function NoIntegrationsEmptyState({ onAction }: { onAction?: () => void }) {
  return (
    <EmptyState
      icon={<Plug className="w-8 h-8" />}
      title="No integrations connected"
      description="Connect your marketing platforms to sync data and get unified insights."
      action={
        onAction
          ? { label: "Add Integration", onClick: onAction, icon: <Plus className="w-4 h-4 mr-2" /> }
          : undefined
      }
    />
  );
}

export function NoSearchResultsEmptyState({ query, onClear }: { query: string; onClear?: () => void }) {
  return (
    <EmptyState
      icon={<Search className="w-8 h-8" />}
      title={`No results for "${query}"`}
      description="Try adjusting your search or filter criteria to find what you're looking for."
      action={onClear ? { label: "Clear Search", onClick: onClear, icon: <RefreshCw className="w-4 h-4 mr-2" /> } : undefined}
    />
  );
}

export function NoDataEmptyState({ title, description }: { title?: string; description?: string }) {
  return (
    <EmptyState
      icon={<FolderOpen className="w-8 h-8" />}
      title={title || "No data available"}
      description={description || "There's no data to display at the moment."}
    />
  );
}

export function EmptyInboxState() {
  return (
    <EmptyState
      icon={<Inbox className="w-8 h-8" />}
      title="Your inbox is empty"
      description="All messages and notifications will appear here."
    />
  );
}
