import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, AlertCircle, Info, Clock, TrendingUp, TrendingDown } from "lucide-react";

interface AlertStats {
  critical: number;
  warning: number;
  info: number;
  avgResponseTime: number;
}

interface AlertStatCardsProps {
  stats: AlertStats;
}

export function AlertStatCards({ stats }: AlertStatCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Critical Alerts */}
      <Card className="border-destructive/20 bg-destructive/5">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Critical Alerts</p>
              <p className="text-3xl font-bold text-destructive mt-1">{stats.critical}</p>
              <p className="text-xs text-muted-foreground mt-1">Require immediate attention</p>
            </div>
            <div className="p-2 rounded-lg bg-destructive/20">
              <AlertTriangle className="w-5 h-5 text-destructive" />
            </div>
          </div>
          <div className="flex items-center gap-1 mt-3">
            <TrendingUp className="w-3 h-3 text-destructive" />
            <span className="text-xs text-destructive font-medium">+1 since yesterday</span>
          </div>
        </CardContent>
      </Card>

      {/* Warnings */}
      <Card className="border-warning/20 bg-warning/5">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Warnings</p>
              <p className="text-3xl font-bold text-warning mt-1">{stats.warning}</p>
              <p className="text-xs text-muted-foreground mt-1">Need review</p>
            </div>
            <div className="p-2 rounded-lg bg-warning/20">
              <AlertCircle className="w-5 h-5 text-warning" />
            </div>
          </div>
          <div className="flex items-center gap-1 mt-3">
            <TrendingDown className="w-3 h-3 text-success" />
            <span className="text-xs text-success font-medium">-2 since yesterday</span>
          </div>
        </CardContent>
      </Card>

      {/* Info */}
      <Card className="border-info/20 bg-info/5">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Info</p>
              <p className="text-3xl font-bold text-info mt-1">{stats.info}</p>
              <p className="text-xs text-muted-foreground mt-1">For your awareness</p>
            </div>
            <div className="p-2 rounded-lg bg-info/20">
              <Info className="w-5 h-5 text-info" />
            </div>
          </div>
          <div className="flex items-center gap-1 mt-3">
            <TrendingUp className="w-3 h-3 text-info" />
            <span className="text-xs text-info font-medium">+3 since yesterday</span>
          </div>
        </CardContent>
      </Card>

      {/* Avg Response Time */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Avg Response Time</p>
              <p className="text-3xl font-bold text-primary mt-1">{stats.avgResponseTime} min</p>
              <p className="text-xs text-muted-foreground mt-1">Time to acknowledge</p>
            </div>
            <div className="p-2 rounded-lg bg-primary/20">
              <Clock className="w-5 h-5 text-primary" />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <Badge variant="success" className="h-5 text-xs">
              On Target
            </Badge>
            <span className="text-xs text-muted-foreground">&lt; 1 hour</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
