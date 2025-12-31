import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Wallet, TrendingUp, PieChart } from "lucide-react";
import type { BudgetSummary } from "@/lib/budget-data";

interface BudgetSummaryCardsProps {
  data: BudgetSummary;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function CircularProgress({ value, size = 64, strokeWidth = 6 }: { value: number; size?: number; strokeWidth?: number }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (Math.min(value, 100) / 100) * circumference;
  
  const getColor = () => {
    if (value < 80) return "stroke-success";
    if (value <= 95) return "stroke-warning";
    return "stroke-destructive";
  };
  
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        <circle
          className="stroke-secondary"
          strokeWidth={strokeWidth}
          fill="none"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className={cn("transition-all duration-500", getColor())}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          r={radius}
          cx={size / 2}
          cy={size / 2}
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: offset,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-bold tabular-nums">{Math.round(value)}%</span>
      </div>
    </div>
  );
}

export function BudgetSummaryCards({ data }: BudgetSummaryCardsProps) {
  const variance = data.totalBudget - data.forecast;
  const variancePercent = (variance / data.totalBudget) * 100;
  const isUnderBudget = variance > 0;
  
  const getForecastBadge = () => {
    if (data.forecast > data.totalBudget * 1.05) {
      return { text: "🔴 Overspending", variant: "destructive" as const };
    }
    if (data.forecast > data.totalBudget) {
      return { text: "🟡 Slight Overpacing", variant: "warning" as const };
    }
    if (data.forecast < data.totalBudget * 0.9) {
      return { text: "🟡 Underpacing", variant: "warning" as const };
    }
    return { text: "🟢 On Track", variant: "success" as const };
  };
  
  const forecastBadge = getForecastBadge();
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Total Budget Card */}
      <Card variant="metric" className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Total Budget</p>
            <p className="text-3xl font-bold tracking-tight tabular-nums">
              {formatCurrency(data.totalBudget)}
            </p>
            <p className="text-sm text-muted-foreground">
              Allocated for December
            </p>
          </div>
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary">
            <Wallet className="w-6 h-6" />
          </div>
        </div>
      </Card>
      
      {/* Spent MTD Card */}
      <Card variant="metric" className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Spent MTD</p>
            <p className="text-3xl font-bold tracking-tight tabular-nums">
              {formatCurrency(data.spentMTD)}
            </p>
            <div className="flex items-center gap-2">
              <Badge 
                variant={data.budgetUtilization < 80 ? "success" : data.budgetUtilization <= 95 ? "warning" : "destructive"}
              >
                {data.budgetUtilization.toFixed(0)}% of budget
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Day {data.daysElapsed} of {data.totalDays}
            </p>
          </div>
          <CircularProgress value={data.budgetUtilization} size={72} strokeWidth={7} />
        </div>
      </Card>
      
      {/* Forecast Card */}
      <Card variant="metric" className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Forecast</p>
            <p className="text-3xl font-bold tracking-tight tabular-nums">
              {formatCurrency(data.forecast)}
            </p>
            <p className="text-sm text-muted-foreground">
              Projected month-end spend
            </p>
            <div className="flex items-center gap-2">
              <span className={cn(
                "text-sm font-medium tabular-nums",
                isUnderBudget ? "text-success" : "text-destructive"
              )}>
                {formatCurrency(Math.abs(variance))} {isUnderBudget ? "under" : "over"} budget ({Math.abs(variancePercent).toFixed(0)}%)
              </span>
            </div>
            <Badge variant={forecastBadge.variant}>
              {forecastBadge.text}
            </Badge>
          </div>
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-accent/10 text-accent">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </Card>
    </div>
  );
}
