import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MoreHorizontal, ExternalLink } from "lucide-react";
import { mockCampaigns, Campaign } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const platformBadgeVariant: Record<string, "meta" | "google" | "linkedin"> = {
  meta: "meta",
  google: "google",
  linkedin: "linkedin",
};

const statusBadgeVariant: Record<string, "active" | "paused" | "draft" | "completed"> = {
  active: "active",
  paused: "paused",
  draft: "draft",
  completed: "completed",
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    compactDisplay: "short",
  }).format(value);
}

export function CampaignTable({ campaigns = [], isLoading }: any) {
  if (isLoading) return <div className="p-6">Loading campaigns...</div>;
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Active Campaigns</CardTitle>
        <Button variant="outline" size="sm">
          View All
          <ExternalLink className="w-3 h-3 ml-1" />
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">
                  Campaign
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">
                  Platform
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">
                  Status
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">
                  Budget
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">
                  Performance
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">
                  ROAS
                </th>
                <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider px-5 py-3">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {mockCampaigns.map((campaign) => {
                const budgetPercent = (campaign.spent / campaign.budget) * 100;
                const isOverBudget = budgetPercent > 90;
                
                return (
                  <tr
                    key={campaign.id}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="font-medium text-foreground">
                        {campaign.name}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {formatNumber(campaign.impressions)} impressions
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={platformBadgeVariant[campaign.platform]} className="capitalize">
                        {campaign.platform}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={statusBadgeVariant[campaign.status]} className="capitalize">
                        {campaign.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className={cn("tabular-nums", isOverBudget && "text-warning")}>
                            {formatCurrency(campaign.spent)}
                          </span>
                          <span className="text-muted-foreground text-xs">
                            / {formatCurrency(campaign.budget)}
                          </span>
                        </div>
                        <Progress
                          value={budgetPercent}
                          className={cn(
                            "h-1.5",
                            isOverBudget && "[&>div]:bg-warning"
                          )}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="space-y-0.5">
                        <div className="text-sm font-medium tabular-nums">
                          {formatNumber(campaign.conversions)} conv
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {campaign.ctr.toFixed(2)}% CTR · {formatCurrency(campaign.cpa)} CPA
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div
                        className={cn(
                          "text-lg font-bold tabular-nums",
                          campaign.roas >= 4 ? "text-success" : campaign.roas >= 2 ? "text-foreground" : "text-warning"
                        )}
                      >
                        {campaign.roas.toFixed(1)}x
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button variant="ghost" size="icon-sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
