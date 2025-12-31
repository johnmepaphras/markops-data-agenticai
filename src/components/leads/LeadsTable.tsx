import { useState, useMemo, useCallback, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
  Eye,
  Pencil,
  Phone,
  Mail,
  Calendar,
  ArrowRightLeft,
  UserPlus,
  MessageSquare,
  Tag,
  Trash2,
  ChevronRight as ExpandIcon,
  Filter,
  X,
} from "lucide-react";
import type { Lead, LeadStage } from "@/lib/leads-data";
import { STAGE_CONFIG, STAGE_ORDER } from "@/lib/leads-data";
import type { TableConfig, TableSort } from "@/lib/table-config";
import { PAGE_SIZE_OPTIONS } from "@/lib/table-config";

interface LeadsTableProps {
  leads: Lead[];
  config: TableConfig;
  onConfigChange: (config: TableConfig) => void;
  selectedLeads: Set<string>;
  onSelectLead: (id: string) => void;
  onSelectAll: (ids: string[]) => void;
  onViewLead: (lead: Lead) => void;
  onEditLead: (lead: Lead) => void;
  onCallLead: (lead: Lead) => void;
  onEmailLead: (lead: Lead) => void;
  onChangeStage: (lead: Lead, stage: LeadStage) => void;
  onAssignLead: (lead: Lead, assignee: string) => void;
  onDeleteLead: (lead: Lead) => void;
  teamMembers: string[];
}

const sourceIcons: Record<string, string> = {
  meta: "📱",
  google: "🔍",
  linkedin: "💼",
  website: "🌐",
  manual: "✍️",
};

const sourceLabels: Record<string, string> = {
  meta: "Meta",
  google: "Google",
  linkedin: "LinkedIn",
  website: "Website",
  manual: "Manual",
};

function getScoreBadge(score: number) {
  if (score >= 80) return { variant: "destructive" as const, emoji: "🔥" };
  if (score >= 50) return { variant: "warning" as const, emoji: "☀️" };
  if (score >= 20) return { variant: "info" as const, emoji: "❄️" };
  return { variant: "secondary" as const, emoji: "⚪" };
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return date.toLocaleDateString();
}

export function LeadsTable({
  leads,
  config,
  onConfigChange,
  selectedLeads,
  onSelectLead,
  onSelectAll,
  onViewLead,
  onEditLead,
  onCallLead,
  onEmailLead,
  onChangeStage,
  onAssignLead,
  onDeleteLead,
  teamMembers,
}: LeadsTableProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});

  // Apply sorting
  const sortedLeads = useMemo(() => {
    const sorted = [...leads];
    for (const sort of config.sortBy) {
      sorted.sort((a, b) => {
        const aVal = a[sort.column as keyof Lead];
        const bVal = b[sort.column as keyof Lead];
        if (aVal === bVal) return 0;
        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;
        const cmp = aVal < bVal ? -1 : 1;
        return sort.direction === "asc" ? cmp : -cmp;
      });
    }
    return sorted;
  }, [leads, config.sortBy]);

  // Apply column filters
  const filteredLeads = useMemo(() => {
    return sortedLeads.filter((lead) => {
      for (const [column, value] of Object.entries(columnFilters)) {
        if (!value) continue;
        const leadValue = String(lead[column as keyof Lead] || "").toLowerCase();
        if (!leadValue.includes(value.toLowerCase())) return false;
      }
      return true;
    });
  }, [sortedLeads, columnFilters]);

  // Pagination
  const totalPages = Math.ceil(filteredLeads.length / config.pageSize);
  const paginatedLeads = useMemo(() => {
    const start = (config.currentPage - 1) * config.pageSize;
    return filteredLeads.slice(start, start + config.pageSize);
  }, [filteredLeads, config.currentPage, config.pageSize]);

  const rowVirtualizer = useVirtualizer({
    count: paginatedLeads.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 56,
    overscan: 5,
  });

  const handleSort = useCallback(
    (column: string, shiftKey: boolean) => {
      const existingSort = config.sortBy.find((s) => s.column === column);
      let newSortBy: TableSort[];

      if (shiftKey && config.sortBy.length > 0) {
        // Multi-column sort
        if (existingSort) {
          newSortBy = config.sortBy.map((s) =>
            s.column === column
              ? { ...s, direction: s.direction === "asc" ? "desc" : "asc" }
              : s
          );
        } else {
          newSortBy = [...config.sortBy, { column, direction: "asc" }];
        }
      } else {
        // Single column sort
        if (existingSort) {
          newSortBy = [
            { column, direction: existingSort.direction === "asc" ? "desc" : "asc" },
          ];
        } else {
          newSortBy = [{ column, direction: "asc" }];
        }
      }

      onConfigChange({ ...config, sortBy: newSortBy });
    },
    [config, onConfigChange]
  );

  const handlePageChange = useCallback(
    (page: number) => {
      onConfigChange({ ...config, currentPage: Math.max(1, Math.min(page, totalPages)) });
    },
    [config, onConfigChange, totalPages]
  );

  const handlePageSizeChange = useCallback(
    (size: string) => {
      onConfigChange({ ...config, pageSize: parseInt(size), currentPage: 1 });
    },
    [config, onConfigChange]
  );

  const toggleRowExpand = useCallback((id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const allSelected = paginatedLeads.every((l) => selectedLeads.has(l.id));
  const someSelected = paginatedLeads.some((l) => selectedLeads.has(l.id));

  const getSortIndicator = (column: string) => {
    const sort = config.sortBy.find((s) => s.column === column);
    if (!sort) return null;
    return sort.direction === "asc" ? (
      <ChevronUp className="w-3 h-3 ml-1" />
    ) : (
      <ChevronDown className="w-3 h-3 ml-1" />
    );
  };

  const startIndex = (config.currentPage - 1) * config.pageSize + 1;
  const endIndex = Math.min(config.currentPage * config.pageSize, filteredLeads.length);

  return (
    <div className="space-y-4">
      {/* Quick Filters */}
      {Object.entries(columnFilters).some(([, v]) => v) && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm text-muted-foreground">Filters:</span>
          {Object.entries(columnFilters).map(
            ([column, value]) =>
              value && (
                <Badge key={column} variant="secondary" className="gap-1">
                  {column}: {value}
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() =>
                      setColumnFilters((prev) => ({ ...prev, [column]: "" }))
                    }
                  />
                </Badge>
              )
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setColumnFilters({})}
          >
            Clear all
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="rounded-lg border border-border overflow-hidden">
        <ScrollArea className="w-full">
          <div ref={parentRef} className="max-h-[600px] overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-card z-10">
                <TableRow className="hover:bg-transparent">
                  {/* Checkbox */}
                  <TableHead className="w-[40px] sticky left-0 bg-card z-20">
                    <Checkbox
                      checked={allSelected}
                      ref={(el) => {
                        if (el) (el as HTMLButtonElement).dataset.state = someSelected && !allSelected ? "indeterminate" : allSelected ? "checked" : "unchecked";
                      }}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          onSelectAll(paginatedLeads.map((l) => l.id));
                        } else {
                          onSelectAll([]);
                        }
                      }}
                    />
                  </TableHead>
                  
                  {/* Expand */}
                  <TableHead className="w-[40px]" />
                  
                  {/* Score */}
                  <TableHead
                    className="cursor-pointer select-none"
                    onClick={(e) => handleSort("score", e.shiftKey)}
                  >
                    <div className="flex items-center">
                      Score
                      {getSortIndicator("score")}
                    </div>
                  </TableHead>
                  
                  {/* Name */}
                  <TableHead
                    className="sticky left-[80px] bg-card z-20 cursor-pointer select-none"
                    onClick={(e) => handleSort("name", e.shiftKey)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        Name
                        {getSortIndicator("name")}
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="h-6 w-6">
                            <Filter className="w-3 h-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <div className="p-2">
                            <Input
                              placeholder="Filter name..."
                              value={columnFilters.name || ""}
                              onChange={(e) =>
                                setColumnFilters((prev) => ({
                                  ...prev,
                                  name: e.target.value,
                                }))
                              }
                              className="h-8"
                            />
                          </div>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableHead>
                  
                  {/* Company */}
                  <TableHead
                    className="cursor-pointer select-none"
                    onClick={(e) => handleSort("company", e.shiftKey)}
                  >
                    <div className="flex items-center">
                      Company
                      {getSortIndicator("company")}
                    </div>
                  </TableHead>
                  
                  {/* Title */}
                  <TableHead>Title</TableHead>
                  
                  {/* Stage */}
                  <TableHead
                    className="cursor-pointer select-none"
                    onClick={(e) => handleSort("stage", e.shiftKey)}
                  >
                    <div className="flex items-center">
                      Stage
                      {getSortIndicator("stage")}
                    </div>
                  </TableHead>
                  
                  {/* Source */}
                  <TableHead
                    className="cursor-pointer select-none"
                    onClick={(e) => handleSort("source", e.shiftKey)}
                  >
                    <div className="flex items-center">
                      Source
                      {getSortIndicator("source")}
                    </div>
                  </TableHead>
                  
                  {/* Assigned To */}
                  <TableHead>Assigned To</TableHead>
                  
                  {/* Created */}
                  <TableHead
                    className="cursor-pointer select-none"
                    onClick={(e) => handleSort("createdAt", e.shiftKey)}
                  >
                    <div className="flex items-center">
                      Created
                      {getSortIndicator("createdAt")}
                    </div>
                  </TableHead>
                  
                  {/* Time in Stage */}
                  <TableHead>Time in Stage</TableHead>
                  
                  {/* Last Activity */}
                  <TableHead>Last Activity</TableHead>
                  
                  {/* Actions */}
                  <TableHead className="w-[60px]" />
                </TableRow>
              </TableHeader>
              
              <TableBody>
                {paginatedLeads.map((lead, index) => {
                  const isExpanded = expandedRows.has(lead.id);
                  const isSelected = selectedLeads.has(lead.id);
                  const scoreBadge = getScoreBadge(lead.score);
                  const stageConfig = STAGE_CONFIG[lead.stage];

                  return (
                    <>
                      <TableRow
                        key={lead.id}
                        className={cn(
                          "transition-colors",
                          isSelected && "bg-primary/5",
                          index % 2 === 0 && "bg-muted/20"
                        )}
                      >
                        {/* Checkbox */}
                        <TableCell className="sticky left-0 bg-inherit">
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() => onSelectLead(lead.id)}
                          />
                        </TableCell>
                        
                        {/* Expand */}
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => toggleRowExpand(lead.id)}
                          >
                            <ExpandIcon
                              className={cn(
                                "w-4 h-4 transition-transform",
                                isExpanded && "rotate-90"
                              )}
                            />
                          </Button>
                        </TableCell>
                        
                        {/* Score */}
                        <TableCell>
                          <Badge variant={scoreBadge.variant} className="text-xs px-1.5">
                            {scoreBadge.emoji} {lead.score}
                          </Badge>
                        </TableCell>
                        
                        {/* Name */}
                        <TableCell className="sticky left-[80px] bg-inherit font-medium">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                              {lead.name.split(" ").map((n) => n[0]).join("")}
                            </div>
                            <div>
                              <p className="font-medium">{lead.name}</p>
                              <p className="text-xs text-muted-foreground">{lead.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        
                        {/* Company */}
                        <TableCell>{lead.company}</TableCell>
                        
                        {/* Title */}
                        <TableCell className="text-muted-foreground">{lead.title}</TableCell>
                        
                        {/* Stage */}
                        <TableCell>
                          <Badge variant="outline" className={stageConfig.bgColor}>
                            <span className={cn("w-2 h-2 rounded-full mr-1.5", stageConfig.color)} />
                            {stageConfig.label}
                          </Badge>
                        </TableCell>
                        
                        {/* Source */}
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <span>{sourceIcons[lead.source]}</span>
                            <span className="text-sm">{sourceLabels[lead.source]}</span>
                          </div>
                        </TableCell>
                        
                        {/* Assigned To */}
                        <TableCell>
                          {lead.assignedTo ? (
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-xs">
                                {lead.assignedTo.split(" ").map((n) => n[0]).join("")}
                              </div>
                              <span className="text-sm">{lead.assignedTo}</span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">Unassigned</span>
                          )}
                        </TableCell>
                        
                        {/* Created */}
                        <TableCell className="text-muted-foreground text-sm">
                          {formatDate(lead.createdAt)}
                        </TableCell>
                        
                        {/* Time in Stage */}
                        <TableCell className="text-muted-foreground text-sm">
                          {lead.timeInStage}
                        </TableCell>
                        
                        {/* Last Activity */}
                        <TableCell>
                          <p className="text-sm text-muted-foreground truncate max-w-[180px]">
                            {lead.recentActivity}
                          </p>
                        </TableCell>
                        
                        {/* Actions */}
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => onViewLead(lead)}>
                                <Eye className="w-4 h-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => onEditLead(lead)}>
                                <Pencil className="w-4 h-4 mr-2" />
                                Edit Lead
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => onCallLead(lead)}>
                                <Phone className="w-4 h-4 mr-2" />
                                Call
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => onEmailLead(lead)}>
                                <Mail className="w-4 h-4 mr-2" />
                                Send Email
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Calendar className="w-4 h-4 mr-2" />
                                Schedule Meeting
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuSub>
                                <DropdownMenuSubTrigger>
                                  <ArrowRightLeft className="w-4 h-4 mr-2" />
                                  Change Stage
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                  {STAGE_ORDER.map((stage) => (
                                    <DropdownMenuItem
                                      key={stage}
                                      onClick={() => onChangeStage(lead, stage)}
                                    >
                                      <span className={cn("w-2 h-2 rounded-full mr-2", STAGE_CONFIG[stage].color)} />
                                      {STAGE_CONFIG[stage].label}
                                    </DropdownMenuItem>
                                  ))}
                                </DropdownMenuSubContent>
                              </DropdownMenuSub>
                              <DropdownMenuSub>
                                <DropdownMenuSubTrigger>
                                  <UserPlus className="w-4 h-4 mr-2" />
                                  Reassign
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                  {teamMembers.map((member) => (
                                    <DropdownMenuItem
                                      key={member}
                                      onClick={() => onAssignLead(lead, member)}
                                    >
                                      {member}
                                    </DropdownMenuItem>
                                  ))}
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => onAssignLead(lead, "")}>
                                    Unassign
                                  </DropdownMenuItem>
                                </DropdownMenuSubContent>
                              </DropdownMenuSub>
                              <DropdownMenuItem>
                                <MessageSquare className="w-4 h-4 mr-2" />
                                Add Note
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Tag className="w-4 h-4 mr-2" />
                                Add Tags
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => onDeleteLead(lead)}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                      
                      {/* Expanded Row */}
                      {isExpanded && (
                        <TableRow className="bg-muted/30">
                          <TableCell colSpan={13} className="p-4">
                            <div className="grid grid-cols-3 gap-6">
                              <div>
                                <h4 className="font-medium mb-2">Contact Info</h4>
                                <div className="space-y-1 text-sm">
                                  <p><span className="text-muted-foreground">Email:</span> {lead.email}</p>
                                  <p><span className="text-muted-foreground">Phone:</span> {lead.phone}</p>
                                  <p><span className="text-muted-foreground">Value:</span> ${lead.value.toLocaleString()}</p>
                                </div>
                              </div>
                              <div>
                                <h4 className="font-medium mb-2">Tags</h4>
                                <div className="flex flex-wrap gap-1">
                                  {lead.tags.length > 0 ? (
                                    lead.tags.map((tag) => (
                                      <Badge key={tag} variant="outline" className="text-xs">
                                        {tag}
                                      </Badge>
                                    ))
                                  ) : (
                                    <span className="text-sm text-muted-foreground">No tags</span>
                                  )}
                                </div>
                              </div>
                              <div>
                                <h4 className="font-medium mb-2">Activity Timeline</h4>
                                <div className="space-y-2">
                                  {lead.activities.slice(0, 3).map((activity, i) => (
                                    <div key={i} className="flex items-start gap-2 text-sm">
                                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5" />
                                      <div>
                                        <p>{activity.description}</p>
                                        <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>
            Showing {startIndex}-{endIndex} of {filteredLeads.length} leads
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page:</span>
            <Select
              value={config.pageSize.toString()}
              onValueChange={handlePageSizeChange}
            >
              <SelectTrigger className="w-[80px] h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <SelectItem key={size} value={size.toString()}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => handlePageChange(1)}
              disabled={config.currentPage === 1}
            >
              <ChevronsLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => handlePageChange(config.currentPage - 1)}
              disabled={config.currentPage === 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            
            <div className="flex items-center gap-1 mx-2">
              <span className="text-sm">Page</span>
              <Input
                type="number"
                min={1}
                max={totalPages}
                value={config.currentPage}
                onChange={(e) => handlePageChange(parseInt(e.target.value) || 1)}
                className="w-14 h-8 text-center"
              />
              <span className="text-sm">of {totalPages}</span>
            </div>
            
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => handlePageChange(config.currentPage + 1)}
              disabled={config.currentPage === totalPages}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => handlePageChange(totalPages)}
              disabled={config.currentPage === totalPages}
            >
              <ChevronsRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
