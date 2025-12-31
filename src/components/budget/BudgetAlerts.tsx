import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AlertCircle, AlertTriangle, Info } from "lucide-react";
import type { BudgetAlert } from "@/lib/budget-data";

interface BudgetAlertsProps {
  alerts: BudgetAlert[];
  activeFilter: string | null;
  onFilterClick: (alertId: string | null) => void;
}

export function BudgetAlerts({ alerts, activeFilter, onFilterClick }: BudgetAlertsProps) {
  const getAlertIcon = (level: BudgetAlert["level"]) => {
    switch (level) {
      case "critical":
        return <AlertCircle className="w-4 h-4" />;
      case "warning":
        return <AlertTriangle className="w-4 h-4" />;
      case "info":
        return <Info className="w-4 h-4" />;
    }
  };
  
  const getAlertStyles = (level: BudgetAlert["level"], isActive: boolean) => {
    const base = "flex items-center gap-3 px-4 py-2.5 rounded-lg cursor-pointer transition-all border";
    
    switch (level) {
      case "critical":
        return cn(
          base,
          isActive
            ? "bg-destructive/20 border-destructive text-destructive"
            : "bg-destructive/10 border-destructive/30 text-destructive hover:bg-destructive/15"
        );
      case "warning":
        return cn(
          base,
          isActive
            ? "bg-warning/20 border-warning text-warning-foreground"
            : "bg-warning/10 border-warning/30 text-warning-foreground hover:bg-warning/15"
        );
      case "info":
        return cn(
          base,
          isActive
            ? "bg-info/20 border-info text-info"
            : "bg-info/10 border-info/30 text-info hover:bg-info/15"
        );
    }
  };
  
  const getAlertEmoji = (level: BudgetAlert["level"]) => {
    switch (level) {
      case "critical":
        return "🔴";
      case "warning":
        return "🟡";
      case "info":
        return "🔵";
    }
  };
  
  if (alerts.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-3">
      {activeFilter && (
        <button
          onClick={() => onFilterClick(null)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-all border border-border"
        >
          <span className="text-sm font-medium">Clear Filter</span>
        </button>
      )}
      
      {alerts.map((alert) => (
        <button
          key={alert.id}
          onClick={() => onFilterClick(activeFilter === alert.id ? null : alert.id)}
          className={getAlertStyles(alert.level, activeFilter === alert.id)}
        >
          <span className="text-base">{getAlertEmoji(alert.level)}</span>
          <span className="text-sm font-semibold uppercase tracking-wide">
            {alert.level}:
          </span>
          <span className="text-sm">
            {alert.message}
          </span>
          <Badge variant="outline" className="ml-1 text-xs">
            {alert.campaignCount}
          </Badge>
        </button>
      ))}
    </div>
  );
}
