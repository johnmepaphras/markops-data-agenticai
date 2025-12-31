import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkline } from "./Sparkline";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useEffect, useState } from "react";

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: number;
  changeLabel?: string;
  sparklineData?: number[];
  progress?: {
    value: number;
    showBar?: boolean;
  };
  badge?: {
    text: string;
    variant: "success" | "warning" | "destructive" | "default";
  };
  onClick?: () => void;
  className?: string;
  animateValue?: boolean;
  prefix?: string;
  suffix?: string;
}

function AnimatedNumber({ 
  value, 
  prefix = "", 
  suffix = "",
  duration = 800 
}: { 
  value: number; 
  prefix?: string; 
  suffix?: string;
  duration?: number;
}) {
  const [displayValue, setDisplayValue] = useState(0);
  
  useEffect(() => {
    const startTime = Date.now();
    const startValue = displayValue;
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (ease-out-cubic)
      const eased = 1 - Math.pow(1 - progress, 3);
      
      const current = startValue + (value - startValue) * eased;
      setDisplayValue(current);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
  }, [value, duration]);
  
  const formattedValue = displayValue >= 1000 
    ? new Intl.NumberFormat("en-US", { 
        notation: displayValue >= 1000000 ? "compact" : "standard",
        maximumFractionDigits: displayValue >= 1000 ? 0 : 1 
      }).format(displayValue)
    : displayValue.toFixed(displayValue % 1 === 0 ? 0 : 1);
  
  return <span>{prefix}{formattedValue}{suffix}</span>;
}

export function KPICard({
  title,
  value,
  subtitle,
  change,
  changeLabel,
  sparklineData,
  progress,
  badge,
  onClick,
  className,
  animateValue = true,
  prefix = "",
  suffix = "",
}: KPICardProps) {
  const getProgressColor = (value: number) => {
    if (value < 80) return "bg-success";
    if (value <= 95) return "bg-warning";
    return "bg-destructive";
  };
  
  const getSparklineColor = () => {
    if (change === undefined) return "primary";
    if (change > 0) return "success";
    if (change < 0) return "destructive";
    return "primary";
  };
  
  const getBadgeVariant = (variant: string) => {
    switch (variant) {
      case "success": return "success";
      case "warning": return "warning";
      case "destructive": return "destructive";
      default: return "secondary";
    }
  };
  
  const numericValue = typeof value === "string" 
    ? parseFloat(value.replace(/[^0-9.-]/g, "")) 
    : value;

  return (
    <Card 
      variant="metric"
      className={cn(
        "p-5 cursor-pointer hover:border-primary/40 transition-all duration-300 group",
        "hover:shadow-lg hover:-translate-y-0.5",
        className
      )}
      onClick={onClick}
    >
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          {badge && (
            <Badge variant={getBadgeVariant(badge.variant)} className="text-xs">
              {badge.text}
            </Badge>
          )}
        </div>
        
        {/* Value */}
        <div className="space-y-1">
          <p className="text-3xl font-bold tracking-tight tabular-nums">
            {animateValue && !isNaN(numericValue) ? (
              <AnimatedNumber value={numericValue} prefix={prefix} suffix={suffix} />
            ) : (
              <span>{prefix}{value}{suffix}</span>
            )}
          </p>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        
        {/* Progress Bar */}
        {progress?.showBar && (
          <div className="space-y-1.5">
            <Progress 
              value={progress.value} 
              className="h-2"
            />
            <div className={cn(
              "h-2 rounded-full transition-all overflow-hidden bg-secondary"
            )}>
              <div 
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  getProgressColor(progress.value)
                )}
                style={{ width: `${progress.value}%` }}
              />
            </div>
          </div>
        )}
        
        {/* Sparkline */}
        {sparklineData && sparklineData.length > 0 && (
          <div className="pt-1">
            <Sparkline 
              data={sparklineData} 
              color={getSparklineColor()}
              height={28}
            />
          </div>
        )}
        
        {/* Change Indicator */}
        {change !== undefined && (
          <div className="flex items-center gap-1.5 pt-1">
            <div className={cn(
              "flex items-center gap-1 text-sm font-semibold tabular-nums",
              change > 0 ? "text-success" : change < 0 ? "text-destructive" : "text-muted-foreground"
            )}>
              {change > 0 ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : change < 0 ? (
                <TrendingDown className="w-3.5 h-3.5" />
              ) : null}
              <span>
                {change > 0 ? "+" : ""}{typeof change === "number" && change % 1 !== 0 ? change.toFixed(1) : change}
                {changeLabel?.includes("x") ? "" : "%"}
              </span>
            </div>
            {changeLabel && (
              <span className="text-xs text-muted-foreground">{changeLabel}</span>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
