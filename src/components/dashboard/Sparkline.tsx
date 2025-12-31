import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface SparklineProps {
  data: number[];
  className?: string;
  color?: "primary" | "success" | "warning" | "destructive";
  height?: number;
  showArea?: boolean;
}

export function Sparkline({ 
  data, 
  className, 
  color = "primary",
  height = 32,
  showArea = true
}: SparklineProps) {
  const pathData = useMemo(() => {
    if (data.length < 2) return { line: "", area: "" };
    
    const width = 100;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    
    const points = data.map((value, index) => ({
      x: (index / (data.length - 1)) * width,
      y: height - ((value - min) / range) * (height - 4) - 2,
    }));
    
    // Create smooth curve using cubic bezier
    let line = `M ${points[0].x} ${points[0].y}`;
    
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i - 1] || points[i];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;
      
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      
      line += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    
    const area = `${line} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;
    
    return { line, area };
  }, [data, height]);
  
  const colorClasses = {
    primary: "stroke-primary fill-primary/20",
    success: "stroke-success fill-success/20",
    warning: "stroke-warning fill-warning/20",
    destructive: "stroke-destructive fill-destructive/20",
  };
  
  const strokeClass = {
    primary: "stroke-primary",
    success: "stroke-success",
    warning: "stroke-warning",
    destructive: "stroke-destructive",
  };

  return (
    <svg 
      viewBox={`0 0 100 ${height}`} 
      className={cn("w-full", className)}
      style={{ height }}
      preserveAspectRatio="none"
    >
      {showArea && (
        <path
          d={pathData.area}
          className={cn("fill-current opacity-20", colorClasses[color])}
          fill="currentColor"
        />
      )}
      <path
        d={pathData.line}
        className={cn("fill-none stroke-2", strokeClass[color])}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
