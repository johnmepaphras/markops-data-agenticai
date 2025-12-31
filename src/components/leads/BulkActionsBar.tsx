import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { X, Users, ArrowRightLeft, Tag, Download, Trash2, ChevronDown } from "lucide-react";
import type { LeadStage } from "@/lib/leads-data";
import { STAGE_CONFIG, STAGE_ORDER } from "@/lib/leads-data";

interface BulkActionsBarProps {
  selectedCount: number;
  onClear: () => void;
  onAssign: (assignee: string) => void;
  onChangeStage: (stage: LeadStage) => void;
  onAddTag: (tag: string) => void;
  onExport: () => void;
  onDelete: () => void;
  teamMembers: string[];
}

const tags = ["enterprise", "high-value", "urgent", "follow-up", "decision-maker"];

export function BulkActionsBar({
  selectedCount,
  onClear,
  onAssign,
  onChangeStage,
  onAddTag,
  onExport,
  onDelete,
  teamMembers,
}: BulkActionsBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className={cn(
      "fixed bottom-6 left-1/2 -translate-x-1/2 z-50",
      "flex items-center gap-3 px-4 py-3 rounded-xl",
      "bg-card border border-border shadow-xl",
      "animate-slide-up"
    )}>
      <div className="flex items-center gap-2">
        <Badge variant="default" className="px-2.5 py-0.5">
          {selectedCount}
        </Badge>
        <span className="text-sm text-muted-foreground">selected</span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClear}>
          <X className="w-3 h-3" />
        </Button>
      </div>

      <div className="h-6 w-px bg-border" />

      {/* Assign To */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1">
            <Users className="w-3 h-3" />
            Assign
            <ChevronDown className="w-3 h-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center">
          {teamMembers.filter(Boolean).map((member) => (
            <DropdownMenuItem key={member} onClick={() => onAssign(member as string)}>
              {member}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => onAssign("")}>
            Unassign
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Change Stage */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1">
            <ArrowRightLeft className="w-3 h-3" />
            Move to
            <ChevronDown className="w-3 h-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center">
          {STAGE_ORDER.map((stage) => (
            <DropdownMenuItem key={stage} onClick={() => onChangeStage(stage)}>
              <span className={cn("w-2 h-2 rounded-full mr-2", STAGE_CONFIG[stage].color)} />
              {STAGE_CONFIG[stage].label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Add Tag */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1">
            <Tag className="w-3 h-3" />
            Tag
            <ChevronDown className="w-3 h-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center">
          {tags.map((tag) => (
            <DropdownMenuItem key={tag} onClick={() => onAddTag(tag)}>
              {tag}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Export */}
      <Button variant="outline" size="sm" onClick={onExport}>
        <Download className="w-3 h-3 mr-1" />
        Export
      </Button>

      {/* Delete */}
      <Button variant="destructive" size="sm" onClick={onDelete}>
        <Trash2 className="w-3 h-3 mr-1" />
        Delete
      </Button>
    </div>
  );
}
