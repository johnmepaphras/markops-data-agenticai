import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { mockAlerts, Alert } from "@/lib/mock-data";
import { AlertTriangle, AlertCircle, Info, ChevronRight, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

const alertIcons: Record<string, React.ReactNode> = {
  critical: <AlertTriangle className="w-4 h-4" />,
  warning: <AlertCircle className="w-4 h-4" />,
  info: <Info className="w-4 h-4" />,
};

const alertColors: Record<string, string> = {
  critical: "text-alert-critical bg-alert-critical/10 border-alert-critical/20",
  warning: "text-alert-warning bg-alert-warning/10 border-alert-warning/20",
  info: "text-alert-info bg-alert-info/10 border-alert-info/20",
};

export function AlertsList() {
  const unreadAlerts = mockAlerts.filter((a) => !a.read);
  const recentAlerts = mockAlerts.slice(0, 4);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <CardTitle>Alerts</CardTitle>
          {unreadAlerts.length > 0 && (
            <Badge variant="critical" className="h-5">
              {unreadAlerts.length} new
            </Badge>
          )}
        </div>
        <Button variant="ghost" size="sm">
          View All
          <ChevronRight className="w-3 h-3 ml-1" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {recentAlerts.map((alert) => (
          <div
            key={alert.id}
            className={cn(
              "flex items-start gap-3 p-3 rounded-lg border transition-all duration-200 hover:shadow-sm cursor-pointer",
              alertColors[alert.type],
              !alert.read && "ring-1 ring-offset-1 ring-offset-background"
            )}
          >
            <div className="shrink-0 mt-0.5">
              {alertIcons[alert.type]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium text-foreground truncate">
                  {alert.title}
                </p>
                {!alert.read && (
                  <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                {alert.message}
              </p>
              <div className="flex items-center gap-3 mt-2">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  {formatDistanceToNow(alert.timestamp, { addSuffix: true })}
                </span>
                {alert.platform && (
                  <Badge
                    variant={alert.platform as "meta" | "google" | "linkedin"}
                    className="h-4 text-2xs"
                  >
                    {alert.platform}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
