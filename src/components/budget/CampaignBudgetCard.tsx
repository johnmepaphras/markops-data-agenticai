import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { Eye, Plus, Clock } from "lucide-react";
import type { CampaignBudget } from "@/lib/budget-data";

interface CampaignBudgetCardProps {
  campaign: CampaignBudget;
  onClick?: () => void;
  onIncreaseBudget?: () => void;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

const platformColors: Record<string, string> = {
  meta: "bg-[hsl(var(--platform-meta))]",
  google: "bg-[hsl(var(--platform-google))]",
  linkedin: "bg-[hsl(var(--platform-linkedin))]",
};

const platformBadgeVariant: Record<string, "meta" | "google" | "linkedin"> = {
  meta: "meta",
  google: "google",
  linkedin: "linkedin",
};

export function CampaignBudgetCard({ campaign, onClick, onIncreaseBudget }: CampaignBudgetCardProps) {
  const getProgressColor = () => {
    if (campaign.utilization >= 100) return "bg-destructive";
    if (campaign.utilization >= 85) return "bg-warning";
    return "bg-success";
  };
  
  const getPacingBadge = () => {
    switch (campaign.pacing) {
      case "exceeded":
        return { text: "🔴 Budget Exceeded", variant: "destructive" as const };
      case "overpacing":
        return { text: "🟡 Overpacing", variant: "warning" as const };
      case "underpacing":
        return { text: "🟡 Underpacing", variant: "warning" as const };
      case "on-track":
        return { text: "🟢 On Track", variant: "success" as const };
    }
  };
  
  const pacingBadge = getPacingBadge();
  
  const getCardBorderClass = () => {
    switch (campaign.alertLevel) {
      case "critical":
        return "border-destructive/50 hover:border-destructive";
      case "warning":
        return "border-warning/50 hover:border-warning";
      case "info":
        return "border-info/50 hover:border-info";
      default:
        return "border-border hover:border-primary/30";
    }
  };

  return (
    <Card
      variant="metric"
      className={cn(
        "p-4 transition-all duration-200 hover:shadow-lg cursor-pointer group",
        getCardBorderClass()
      )}
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant={platformBadgeVariant[campaign.platform]}>
              {campaign.platform.charAt(0).toUpperCase() + campaign.platform.slice(1)}
            </Badge>
          </div>
          <h3 className="font-semibold text-foreground truncate">{campaign.name}</h3>
        </div>
      </div>
      
      {/* Progress */}
      <div className="space-y-2 mb-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Budget Progress</span>
          <span className={cn(
            "font-semibold tabular-nums",
            campaign.utilization >= 100 ? "text-destructive" : 
            campaign.utilization >= 85 ? "text-warning" : "text-foreground"
          )}>
            {campaign.utilization.toFixed(0)}%
          </span>
        </div>
        <div className="h-2 rounded-full bg-secondary overflow-hidden">
          <div
            className={cn("h-full rounded-full transition-all duration-500", getProgressColor())}
            style={{ width: `${Math.min(campaign.utilization, 100)}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-foreground font-medium tabular-nums">
            {formatCurrency(campaign.spent)}
          </span>
          <span className="text-muted-foreground">
            / {formatCurrency(campaign.budget)}
          </span>
        </div>
      </div>
      
      {/* Stats */}
      <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{campaign.daysRemaining} days left</span>
        </div>
        <span>~{formatCurrency(campaign.dailyAverage)}/day</span>
      </div>
      
      {/* Pacing Badge */}
      <div className="mb-3">
        <Badge variant={pacingBadge.variant} className="text-xs">
          {pacingBadge.text}
        </Badge>
      </div>
      
      {/* Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          className="flex-1 text-xs"
          onClick={(e) => {
            e.stopPropagation();
            onClick?.();
          }}
        >
          <Eye className="w-3 h-3 mr-1" />
          View Details
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="flex-1 text-xs"
          onClick={(e) => {
            e.stopPropagation();
            onIncreaseBudget?.();
          }}
        >
          <Plus className="w-3 h-3 mr-1" />
          Increase Budget
        </Button>
      </div>
    </Card>
  );
}
