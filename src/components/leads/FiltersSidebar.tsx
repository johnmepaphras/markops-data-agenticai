import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import type { LeadFilters, LeadSource } from "@/lib/leads-data";

interface FiltersSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  filters: LeadFilters;
  onFiltersChange: (filters: LeadFilters) => void;
  onClear: () => void;
  teamMembers: string[];
}

const sourceOptions: { value: LeadSource | "all"; label: string }[] = [
  { value: "all", label: "All Sources" },
  { value: "meta", label: "Meta" },
  { value: "google", label: "Google" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "website", label: "Website Form" },
  { value: "manual", label: "Manual" },
];

const scoreRangeOptions = [
  { value: "all", label: "All Scores" },
  { value: "hot", label: "Hot (80-100)" },
  { value: "warm", label: "Warm (50-79)" },
  { value: "cold", label: "Cold (20-49)" },
  { value: "unqualified", label: "Unqualified (0-19)" },
];

const dateRangeOptions = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
];

const tagOptions = ["enterprise", "high-value", "urgent", "follow-up", "decision-maker", "technical", "budget-approved", "competitor"];

export function FiltersSidebar({
  isOpen,
  onClose,
  filters,
  onFiltersChange,
  onClear,
  teamMembers,
}: FiltersSidebarProps) {
  const handleOwnerChange = (owner: string) => {
    onFiltersChange({ ...filters, owner });
  };

  const handleSourceChange = (source: LeadSource | "all") => {
    onFiltersChange({ ...filters, source });
  };

  const handleScoreRangeChange = (scoreRange: LeadFilters["scoreRange"]) => {
    onFiltersChange({ ...filters, scoreRange });
  };

  const handleDateRangeChange = (dateRange: LeadFilters["dateRange"]) => {
    onFiltersChange({ ...filters, dateRange });
  };

  const handleTagToggle = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];
    onFiltersChange({ ...filters, tags: newTags });
  };

  const ownerOptions = ["all", "me", "myTeam", "unassigned", ...teamMembers.filter(Boolean)];

  return (
    <div
      className={cn(
        "fixed right-0 top-0 h-full w-80 bg-card border-l border-border shadow-xl z-50 transition-transform duration-300",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}
    >
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="font-semibold text-lg">Filters</h3>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <ScrollArea className="h-[calc(100vh-140px)]">
        <div className="p-4 space-y-6">
          {/* Owner Filter */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Owner</Label>
            <div className="space-y-2">
              {ownerOptions.map((owner) => (
                <div key={owner} className="flex items-center gap-2">
                  <Checkbox
                    id={`owner-${owner}`}
                    checked={filters.owner === owner}
                    onCheckedChange={() => handleOwnerChange(owner)}
                  />
                  <label
                    htmlFor={`owner-${owner}`}
                    className="text-sm cursor-pointer capitalize"
                  >
                    {owner === "all" ? "All" : owner === "me" ? "Me" : owner === "myTeam" ? "My Team" : owner === "unassigned" ? "Unassigned" : owner}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Source Filter */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Source</Label>
            <div className="space-y-2">
              {sourceOptions.map((option) => (
                <div key={option.value} className="flex items-center gap-2">
                  <Checkbox
                    id={`source-${option.value}`}
                    checked={filters.source === option.value}
                    onCheckedChange={() => handleSourceChange(option.value)}
                  />
                  <label
                    htmlFor={`source-${option.value}`}
                    className="text-sm cursor-pointer"
                  >
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Score Range Filter */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Score Range</Label>
            <div className="space-y-2">
              {scoreRangeOptions.map((option) => (
                <div key={option.value} className="flex items-center gap-2">
                  <Checkbox
                    id={`score-${option.value}`}
                    checked={filters.scoreRange === option.value}
                    onCheckedChange={() => handleScoreRangeChange(option.value as LeadFilters["scoreRange"])}
                  />
                  <label
                    htmlFor={`score-${option.value}`}
                    className="text-sm cursor-pointer"
                  >
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Date Range Filter */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Date Added</Label>
            <div className="space-y-2">
              {dateRangeOptions.map((option) => (
                <div key={option.value} className="flex items-center gap-2">
                  <Checkbox
                    id={`date-${option.value}`}
                    checked={filters.dateRange === option.value}
                    onCheckedChange={() => handleDateRangeChange(option.value as LeadFilters["dateRange"])}
                  />
                  <label
                    htmlFor={`date-${option.value}`}
                    className="text-sm cursor-pointer"
                  >
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Tags Filter */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Tags</Label>
            <div className="flex flex-wrap gap-2">
              {tagOptions.map((tag) => (
                <Button
                  key={tag}
                  variant={filters.tags.includes(tag) ? "default" : "outline"}
                  size="sm"
                  className="text-xs"
                  onClick={() => handleTagToggle(tag)}
                >
                  {tag}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>

      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border bg-card">
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onClear}>
            Clear All
          </Button>
          <Button className="flex-1" onClick={onClose}>
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}
