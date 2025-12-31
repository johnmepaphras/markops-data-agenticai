import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CheckCircle, AlertCircle, Clock } from "lucide-react";
import type { ComplianceStats } from "@/lib/social-data";
import { PLATFORM_CONFIG } from "@/lib/social-data";

interface ComplianceCardProps {
  monthStats: ComplianceStats;
  weekStats: ComplianceStats;
}

function getComplianceColor(rate: number) {
  if (rate >= 95) return { color: "text-success", bg: "bg-success", label: "Excellent" };
  if (rate >= 85) return { color: "text-warning", bg: "bg-warning", label: "Good" };
  return { color: "text-destructive", bg: "bg-destructive", label: "Needs Improvement" };
}

export function ComplianceCard({ monthStats, weekStats }: ComplianceCardProps) {
  const monthColor = getComplianceColor(monthStats.complianceRate);
  const weekColor = getComplianceColor(weekStats.complianceRate);

  return (
    <Card variant="glass" className="w-full lg:w-80">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-primary" />
          Compliance Score
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* This Month */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">This Month</span>
            <Badge variant={monthStats.complianceRate >= 95 ? "success" : monthStats.complianceRate >= 85 ? "warning" : "destructive"}>
              {monthColor.label}
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <span className={cn("text-3xl font-bold tabular-nums", monthColor.color)}>
              {monthStats.complianceRate}%
            </span>
            <div className="flex-1">
              <Progress value={monthStats.complianceRate} className="h-2" />
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-success" />
              {monthStats.totalPosted} posted
            </span>
            <span className="flex items-center gap-1">
              <AlertCircle className="w-3 h-3 text-destructive" />
              {monthStats.totalMissed} missed
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-muted-foreground" />
              {monthStats.totalPlanned} planned
            </span>
          </div>
        </div>

        {/* This Week */}
        <div className="space-y-2 pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">This Week</span>
            <span className={cn("text-lg font-bold tabular-nums", weekColor.color)}>
              {weekStats.complianceRate}%
            </span>
          </div>
          <Progress value={weekStats.complianceRate} className="h-1.5" />
          <p className="text-xs text-muted-foreground">
            {weekStats.totalPosted}/{weekStats.totalPlanned} posts
          </p>
        </div>

        {/* By Platform */}
        <div className="space-y-2 pt-2 border-t border-border">
          <span className="text-xs font-medium text-muted-foreground">By Platform</span>
          <div className="space-y-1.5">
            {Object.entries(monthStats.byPlatform).map(([platform, stats]) => (
              <div key={platform} className="flex items-center gap-2">
                <span className="text-sm">{PLATFORM_CONFIG[platform as keyof typeof PLATFORM_CONFIG]?.icon}</span>
                <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div
                    className={cn("h-full rounded-full", getComplianceColor(stats.rate).bg)}
                    style={{ width: `${stats.rate}%` }}
                  />
                </div>
                <span className="text-xs tabular-nums text-muted-foreground w-10 text-right">
                  {stats.rate}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
