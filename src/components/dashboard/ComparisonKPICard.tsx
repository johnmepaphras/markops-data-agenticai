import React from "react";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ComparisonKPICardProps {
  title: string;
  currentValue: number;
  previousValue: number;
  change: number;
  prefix?: string;
  suffix?: string;
  formatValue?: (val: number) => string;
}

export const ComparisonKPICard: React.FC<ComparisonKPICardProps> = ({
  title,
  currentValue,
  previousValue,
  change,
  prefix = "",
  suffix = "",
  formatValue,
}) => {
  const isPositive = change > 0;
  const isNegative = change < 0;

  const isCountMetric = title.toLowerCase().includes("impressions") || 
      title.toLowerCase().includes("clicks") || 
      title.toLowerCase().includes("reach") || 
      title.toLowerCase().includes("leads") || 
      title.toLowerCase().includes("conversions") || 
      title.toLowerCase().includes("active campaigns");

  const defaultFormat = (val: number) => {
    if (isNaN(val)) return "0";
    return val.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: isCountMetric ? 0 : 2,
    });
  };

  const formatter = formatValue || defaultFormat;

  return (
    <Card className="overflow-hidden border-none shadow-sm bg-card/50 hover:bg-card transition-all duration-200">
      <CardContent className="p-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {title}
          </span>
          
          <div className="flex items-baseline justify-between mt-1">
            <div className="flex flex-col">
              <span className="text-2xl font-bold tracking-tight">
                {prefix}{formatter(currentValue)}{suffix}
              </span>
              <span className="text-[10px] text-muted-foreground mt-0.5">
                vs {prefix}{formatter(previousValue)}{suffix} prev.
              </span>
            </div>
            
            <div className={cn(
              "flex items-center gap-0.5 px-2 py-1 rounded-full text-[11px] font-bold transition-colors",
              isPositive ? "bg-emerald-500/10 text-emerald-500" : 
              isNegative ? "bg-rose-500/10 text-rose-500" : 
              "bg-slate-500/10 text-slate-500"
            )}>
              {isPositive ? (
                <ArrowUpRight className="w-3 h-3" />
              ) : isNegative ? (
                <ArrowDownRight className="w-3 h-3" />
              ) : (
                <Minus className="w-3 h-3" />
              )}
              {Math.abs(change).toFixed(1)}%
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
