import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertTriangle,
  AlertCircle,
  Info,
  Clock,
  DollarSign,
  TrendingUp,
  Users,
  Share2,
  Settings,
  MoreHorizontal,
  Check,
  X,
  Bell,
  UserPlus,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Alert } from "@/lib/alerts-data";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

interface AlertCardProps {
  alert: Alert;
  onAcknowledge: (id: string) => void;
  onDismiss: (id: string) => void;
  onSnooze: (id: string, duration: number) => void;
}

export function AlertCard({ alert, onAcknowledge, onDismiss, onSnooze }: AlertCardProps) {
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();

  const getSeverityIcon = () => {
    switch (alert.severity) {
      case 'critical':
        return <AlertTriangle className="w-5 h-5" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5" />;
      case 'info':
        return <Info className="w-5 h-5" />;
    }
  };

  const getSeverityStyles = () => {
    switch (alert.severity) {
      case 'critical':
        return 'border-l-destructive bg-destructive/5';
      case 'warning':
        return 'border-l-warning bg-warning/5';
      case 'info':
        return 'border-l-info bg-info/5';
    }
  };

  const getSeverityBadge = () => {
    switch (alert.severity) {
      case 'critical':
        return <Badge variant="critical">CRITICAL</Badge>;
      case 'warning':
        return <Badge variant="warning">WARNING</Badge>;
      case 'info':
        return <Badge variant="info">INFO</Badge>;
    }
  };

  const getCategoryIcon = () => {
    switch (alert.category) {
      case 'budget':
        return <DollarSign className="w-4 h-4" />;
      case 'campaign':
        return <TrendingUp className="w-4 h-4" />;
      case 'lead':
        return <Users className="w-4 h-4" />;
      case 'social':
        return <Share2 className="w-4 h-4" />;
      case 'system':
        return <Settings className="w-4 h-4" />;
    }
  };

  const getStatusBadge = () => {
    switch (alert.status) {
      case 'open':
        return <Badge variant="outline" className="text-info border-info/30">Open</Badge>;
      case 'acknowledged':
        return <Badge variant="outline" className="text-warning border-warning/30">Acknowledged</Badge>;
      case 'resolved':
        return <Badge variant="outline" className="text-success border-success/30">Resolved</Badge>;
      case 'dismissed':
        return <Badge variant="outline" className="text-muted-foreground">Dismissed</Badge>;
    }
  };

  const handleAction = (action: { type: string; target: string }) => {
    if (action.type === 'navigate') {
      navigate(action.target);
    }
    // Modal actions would be handled by parent
  };

  return (
    <div
      className={cn(
        "border-l-4 rounded-lg border border-border p-4 transition-all duration-200 hover:shadow-md",
        getSeverityStyles(),
        alert.status === 'open' && "ring-1 ring-offset-1 ring-offset-background ring-primary/20"
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className={cn(
            "shrink-0 p-2 rounded-lg",
            alert.severity === 'critical' && "bg-destructive/20 text-destructive",
            alert.severity === 'warning' && "bg-warning/20 text-warning",
            alert.severity === 'info' && "bg-info/20 text-info"
          )}>
            {getSeverityIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              {getSeverityBadge()}
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
              </span>
            </div>
            <h3 className="font-semibold text-foreground">{alert.title}</h3>
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1 capitalize">
                {getCategoryIcon()}
                {alert.category} Alert
              </span>
              {alert.metadata?.platform && (
                <>
                  <span>•</span>
                  <Badge variant={alert.metadata.platform as any} className="h-4 text-2xs capitalize">
                    {alert.metadata.platform}
                  </Badge>
                </>
              )}
              {alert.metadata?.campaign && (
                <>
                  <span>•</span>
                  <span>{alert.metadata.campaign}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onAcknowledge(alert.id)}>
              <Check className="w-4 h-4 mr-2" />
              Acknowledge
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDismiss(alert.id)}>
              <X className="w-4 h-4 mr-2" />
              Dismiss
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onSnooze(alert.id, 1)}>
              <Clock className="w-4 h-4 mr-2" />
              Snooze 1 hour
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSnooze(alert.id, 3)}>
              <Clock className="w-4 h-4 mr-2" />
              Snooze 3 hours
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onSnooze(alert.id, 24)}>
              <Clock className="w-4 h-4 mr-2" />
              Snooze 24 hours
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <UserPlus className="w-4 h-4 mr-2" />
              Assign
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Description */}
      <p className="text-sm text-muted-foreground mt-3">{alert.description}</p>

      {/* Impact */}
      <div className="flex items-center gap-2 mt-3">
        <span className="text-xs font-medium text-muted-foreground">Impact:</span>
        <Badge
          variant="outline"
          className={cn(
            "text-xs",
            alert.impactLevel === 'high' && "border-destructive/30 text-destructive",
            alert.impactLevel === 'medium' && "border-warning/30 text-warning",
            alert.impactLevel === 'low' && "border-info/30 text-info"
          )}
        >
          {alert.impactLevel.charAt(0).toUpperCase() + alert.impactLevel.slice(1)}
        </Badge>
      </div>

      {/* Expandable Recommendations */}
      <div className="mt-3">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3 h-3 mr-1" />
              Hide Recommendations
            </>
          ) : (
            <>
              <ChevronDown className="w-3 h-3 mr-1" />
              Show Recommendations ({alert.recommendations.length})
            </>
          )}
        </Button>

        {expanded && (
          <div className="mt-2 pl-4 border-l-2 border-border">
            <p className="text-xs font-medium text-muted-foreground mb-2">Recommended Actions:</p>
            <ul className="space-y-1">
              {alert.recommendations.map((rec, idx) => (
                <li key={idx} className="text-sm text-foreground flex items-start gap-2">
                  <span className="text-primary">•</span>
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap items-center gap-2 mt-4">
        {alert.quickActions.map((action, idx) => (
          <Button
            key={idx}
            variant={action.primary ? "default" : "outline"}
            size="sm"
            onClick={() => handleAction(action)}
          >
            {action.label}
          </Button>
        ))}

        {alert.status === 'open' && (
          <>
            <Button variant="ghost" size="sm" onClick={() => onAcknowledge(alert.id)}>
              <Check className="w-4 h-4 mr-1" />
              Acknowledge
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onDismiss(alert.id)}>
              <X className="w-4 h-4 mr-1" />
              Dismiss
            </Button>
          </>
        )}
      </div>

      {/* Status Footer */}
      <div className="flex items-center gap-3 mt-4 pt-3 border-t border-border">
        {getStatusBadge()}
        {alert.assignedTo && (
          <span className="text-xs text-muted-foreground">
            Assigned: {alert.assignedTo}
          </span>
        )}
        {alert.acknowledgedAt && (
          <span className="text-xs text-muted-foreground">
            Acknowledged: {formatDistanceToNow(new Date(alert.acknowledgedAt), { addSuffix: true })}
          </span>
        )}
      </div>
    </div>
  );
}
