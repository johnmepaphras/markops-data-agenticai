import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface ComparisonBarChartProps {
  title: string;
  metric: string;
  current: number;
  previous: number;
  prefix?: string;
  suffix?: string;
}

export const ComparisonBarChart: React.FC<ComparisonBarChartProps> = ({
  title,
  metric,
  current,
  previous,
  prefix = "",
  suffix = ""
}) => {
  const data = [
    {
      name: "Previous",
      value: previous,
      fill: "hsl(var(--muted-foreground) / 0.3)"
    },
    {
      name: "Current",
      value: current,
      fill: "hsl(var(--primary))"
    }
  ];

  const formatValue = (val: any) => {
    const num = parseFloat(val);
    if (isNaN(num)) return val;
    return `${prefix}${num.toLocaleString()}${suffix}`;
  };

  return (
    <Card className="border-none shadow-sm bg-card/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                tickFormatter={formatValue}
              />
              <Tooltip 
                cursor={{ fill: "transparent" }}
                contentStyle={{ 
                  backgroundColor: "hsl(var(--card))", 
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px"
                }}
                formatter={(val: any) => [formatValue(val), metric]}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={40}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};
