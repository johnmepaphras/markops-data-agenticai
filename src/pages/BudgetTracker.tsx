import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Plus,
  Filter,
  Download,
} from "lucide-react";
import { mockCampaigns, mockMetrics } from "@/lib/mock-data";

export default function BudgetTracker() {
  const budgetUsedPercent = (mockMetrics.totalSpend / mockMetrics.totalBudget) * 100;

  const getBudgetStatus = (spent: number, budget: number) => {
    const percent = (spent / budget) * 100;
    if (percent >= 100) return { status: "exceeded", color: "destructive" };
    if (percent >= 90) return { status: "critical", color: "destructive" };
    if (percent >= 80) return { status: "warning", color: "warning" };
    return { status: "healthy", color: "success" };
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Budget Tracker</h1>
          <p className="text-muted-foreground">Monitor spend across all campaigns with proactive alerts</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button size="sm">
            <Plus className="w-4 h-4 mr-2" />
            Add Budget
          </Button>
        </div>
      </div>

      {/* Overall Budget Summary */}
      <Card variant="glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-primary" />
            Total Budget Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Budget</p>
              <p className="text-3xl font-bold text-foreground">${mockMetrics.totalBudget.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Spent</p>
              <p className="text-3xl font-bold text-foreground">${mockMetrics.totalSpend.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Remaining</p>
              <p className="text-3xl font-bold text-success">
                ${(mockMetrics.totalBudget - mockMetrics.totalSpend).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Budget Used</p>
              <div className="flex items-center gap-2">
                <p className="text-3xl font-bold text-foreground">{budgetUsedPercent.toFixed(1)}%</p>
                {budgetUsedPercent >= 80 && (
                  <AlertTriangle className="w-5 h-5 text-warning" />
                )}
              </div>
            </div>
          </div>
          <div className="mt-6">
            <Progress value={budgetUsedPercent} className="h-3" />
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>0%</span>
              <span className="text-warning">80% threshold</span>
              <span className="text-destructive">90% alert</span>
              <span>100%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Campaign Budgets */}
      <Card variant="glass">
        <CardHeader>
          <CardTitle>Campaign Budgets</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockCampaigns.map((campaign) => {
              const spentPercent = (campaign.spent / campaign.budget) * 100;
              const budgetStatus = getBudgetStatus(campaign.spent, campaign.budget);
              
              return (
                <div
                  key={campaign.id}
                  className="p-4 rounded-lg border border-border bg-card/50 hover:bg-card transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3">
                      <Badge variant={campaign.platform}>{campaign.platform}</Badge>
                      <span className="font-medium text-foreground">{campaign.name}</span>
                      <Badge variant={campaign.status}>{campaign.status}</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="text-right">
                        <span className="text-muted-foreground">Spent: </span>
                        <span className="font-medium">${campaign.spent.toLocaleString()}</span>
                        <span className="text-muted-foreground"> / ${campaign.budget.toLocaleString()}</span>
                      </div>
                      <Badge variant={budgetStatus.color as any}>
                        {spentPercent.toFixed(0)}%
                      </Badge>
                    </div>
                  </div>
                  <Progress value={spentPercent} className="h-2" />
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-success" />
                        ROAS: {campaign.roas}x
                      </span>
                      <span className="flex items-center gap-1">
                        <TrendingDown className="w-3 h-3 text-warning" />
                        CPA: ${campaign.cpa}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      Remaining: ${(campaign.budget - campaign.spent).toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
