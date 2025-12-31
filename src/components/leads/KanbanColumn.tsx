import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LeadCard } from "./LeadCard";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import type { Lead, LeadStage } from "@/lib/leads-data";
import { STAGE_CONFIG } from "@/lib/leads-data";

interface KanbanColumnProps {
  stage: LeadStage;
  leads: Lead[];
  selectedLeads: Set<string>;
  onSelectLead: (id: string) => void;
  onCallLead: (lead: Lead) => void;
  onEmailLead: (lead: Lead) => void;
  onViewLead: (lead: Lead) => void;
  onAddLead?: () => void;
}

export function KanbanColumn({
  stage,
  leads,
  selectedLeads,
  onSelectLead,
  onCallLead,
  onEmailLead,
  onViewLead,
  onAddLead,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const config = STAGE_CONFIG[stage];

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col min-w-[280px] max-w-[320px] flex-shrink-0 rounded-lg border border-border bg-card/50",
        isOver && "ring-2 ring-primary border-primary bg-primary/5"
      )}
    >
      {/* Column Header */}
      <div className={cn("p-3 rounded-t-lg", config.bgColor)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn("w-2 h-2 rounded-full", config.color)} />
            <span className="font-semibold text-sm text-foreground">{config.label}</span>
          </div>
          <Badge variant="secondary" className="text-xs">
            {leads.length}
          </Badge>
        </div>
      </div>

      {/* Cards Container */}
      <ScrollArea className="flex-1 p-2">
        <SortableContext items={leads.map(l => l.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2 min-h-[200px]">
            {leads.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                isSelected={selectedLeads.has(lead.id)}
                onSelect={onSelectLead}
                onCall={onCallLead}
                onEmail={onEmailLead}
                onView={onViewLead}
              />
            ))}
            {leads.length === 0 && (
              <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
                No leads in this stage
              </div>
            )}
          </div>
        </SortableContext>
      </ScrollArea>

      {/* Add Lead Button */}
      <div className="p-2 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-xs text-muted-foreground hover:text-foreground"
          onClick={onAddLead}
        >
          <Plus className="w-3 h-3 mr-1" />
          Add Lead
        </Button>
      </div>
    </div>
  );
}
