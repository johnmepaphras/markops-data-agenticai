import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Calendar } from "lucide-react";
import type { DateRange, Platform } from "@/lib/campaign-data";

interface DashboardFiltersProps {
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  platform: Platform;
  onPlatformChange: (platform: Platform) => void;
}

const platforms: { value: Platform; label: string; color?: string }[] = [
  { value: "all", label: "All Platforms" },
  { value: "meta", label: "Meta", color: "bg-[hsl(var(--platform-meta))]" },
  { value: "google", label: "Google", color: "bg-[hsl(var(--platform-google))]" },
  { value: "linkedin", label: "LinkedIn", color: "bg-[hsl(var(--platform-linkedin))]" },
];

export function DashboardFilters({
  dateRange,
  onDateRangeChange,
  platform,
  onPlatformChange,
}: DashboardFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
      {/* Date Range Selector */}
      <div className="flex items-center gap-2">
        <Calendar className="w-4 h-4 text-muted-foreground" />
        <Select value={dateRange} onValueChange={(v) => onDateRangeChange(v as DateRange)}>
          <SelectTrigger className="w-[160px] bg-card">
            <SelectValue placeholder="Select range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="7days">Last 7 days</SelectItem>
            <SelectItem value="30days">Last 30 days</SelectItem>
            <SelectItem value="custom">Custom range</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {/* Platform Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {platforms.map((p) => (
          <Button
            key={p.value}
            variant={platform === p.value ? "default" : "outline"}
            size="sm"
            onClick={() => onPlatformChange(p.value)}
            className={cn(
              "transition-all",
              platform === p.value && p.color && p.value !== "all" && p.color
            )}
          >
            {p.color && p.value !== "all" && (
              <span className={cn("w-2 h-2 rounded-full mr-2", p.color)} />
            )}
            {p.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
