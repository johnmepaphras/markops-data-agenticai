import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  CartesianGrid,
  TooltipProps,
} from "recharts";
import type { BudgetSummary } from "@/lib/budget-data";
import { TrendingUp } from "lucide-react";

interface BurnDownChartProps {
  data: BudgetSummary;
}

function formatCurrency(value: number): string {
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(0)}k`;
  }
  return `$${value}`;
}

function formatCurrencyFull(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function CustomTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload || !payload.length) return null;
  
  return (
    <div className="bg-popover border border-border rounded-lg shadow-lg p-3 text-sm">
      <p className="font-medium text-foreground mb-2">Day {label}</p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2 py-0.5">
          <span 
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-medium text-foreground tabular-nums">
            {formatCurrencyFull(entry.value as number)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function BurnDownChart({ data }: BurnDownChartProps) {
  // Prepare chart data
  const chartData = Array.from({ length: data.totalDays }, (_, i) => {
    const day = i + 1;
    const actual = day <= data.daysElapsed ? data.dailySpend[i] : undefined;
    const expected = data.expectedSpend[i];
    const forecast = day >= data.daysElapsed ? data.forecastSpend[i] : undefined;
    
    return {
      day,
      actual,
      expected,
      forecast,
    };
  });
  
  // Calculate zone boundaries
  const greenZone = data.totalBudget * 0.8;
  const amberZone = data.totalBudget * 0.95;
  
  return (
    <Card variant="glass">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <TrendingUp className="w-5 h-5 text-primary" />
          Budget Burn-Down
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
              <defs>
                <linearGradient id="actualGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
              
              {/* Budget zones */}
              <ReferenceArea
                y1={0}
                y2={greenZone}
                fill="hsl(var(--success))"
                fillOpacity={0.05}
              />
              <ReferenceArea
                y1={greenZone}
                y2={amberZone}
                fill="hsl(var(--warning))"
                fillOpacity={0.08}
              />
              <ReferenceArea
                y1={amberZone}
                y2={data.totalBudget}
                fill="hsl(var(--destructive))"
                fillOpacity={0.08}
              />
              
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                tickFormatter={(value) => `${value}`}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                tickFormatter={formatCurrency}
                domain={[0, data.totalBudget * 1.05]}
              />
              
              <Tooltip content={<CustomTooltip />} />
              
              {/* Budget limit line */}
              <ReferenceLine
                y={data.totalBudget}
                stroke="hsl(var(--destructive))"
                strokeDasharray="5 5"
                strokeWidth={2}
                label={{
                  value: formatCurrencyFull(data.totalBudget),
                  position: "right",
                  fill: "hsl(var(--destructive))",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
              
              {/* Current day marker */}
              <ReferenceLine
                x={data.daysElapsed}
                stroke="hsl(var(--foreground))"
                strokeDasharray="3 3"
                strokeWidth={1}
                label={{
                  value: "Today",
                  position: "top",
                  fill: "hsl(var(--foreground))",
                  fontSize: 11,
                }}
              />
              
              {/* Expected spend line */}
              <Line
                type="linear"
                dataKey="expected"
                name="Expected"
                stroke="hsl(var(--muted-foreground))"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
                connectNulls
              />
              
              {/* Forecast line */}
              <Line
                type="monotone"
                dataKey="forecast"
                name="Forecast"
                stroke="hsl(var(--accent))"
                strokeDasharray="3 3"
                strokeWidth={2}
                dot={false}
                connectNulls
              />
              
              {/* Actual spend area */}
              <Area
                type="monotone"
                dataKey="actual"
                name="Actual Spend"
                stroke="hsl(var(--primary))"
                strokeWidth={2.5}
                fill="url(#actualGradient)"
                connectNulls
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        
        {/* Legend */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-4 h-0.5 bg-primary rounded" />
            <span className="text-muted-foreground">Actual Spend</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-0.5 bg-muted-foreground rounded" style={{ borderStyle: "dashed" }} />
            <span className="text-muted-foreground">Expected Pace</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-0.5 bg-accent rounded" style={{ borderStyle: "dotted" }} />
            <span className="text-muted-foreground">Forecast</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-success/20 border border-success/50" />
            <span className="text-muted-foreground">Safe (0-80%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-warning/20 border border-warning/50" />
            <span className="text-muted-foreground">Caution (80-95%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-destructive/20 border border-destructive/50" />
            <span className="text-muted-foreground">Danger (95%+)</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
