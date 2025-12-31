import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { KanbanColumn } from "./KanbanColumn";
import { LeadCard } from "./LeadCard";
import { useToast } from "@/hooks/use-toast";
import type { Lead, LeadStage } from "@/lib/leads-data";
import { STAGE_ORDER, STAGE_CONFIG, getLeadsByStage } from "@/lib/leads-data";

interface KanbanBoardProps {
  leads: Lead[];
  onLeadsChange: (leads: Lead[]) => void;
  selectedLeads: Set<string>;
  onSelectLead: (id: string) => void;
  onCallLead: (lead: Lead) => void;
  onEmailLead: (lead: Lead) => void;
  onViewLead: (lead: Lead) => void;
  onAddLead?: (stage?: LeadStage) => void;
}

export function KanbanBoard({
  leads,
  onLeadsChange,
  selectedLeads,
  onSelectLead,
  onCallLead,
  onEmailLead,
  onViewLead,
  onAddLead,
}: KanbanBoardProps) {
  const { toast } = useToast();
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const leadsByStage = getLeadsByStage(leads);
  const activeLead = activeId ? leads.find((l) => l.id === activeId) : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const leadId = active.id as string;
    const targetStage = over.id as LeadStage;
    
    // Check if dropped on a column (stage)
    if (STAGE_ORDER.includes(targetStage)) {
      const lead = leads.find((l) => l.id === leadId);
      if (lead && lead.stage !== targetStage) {
        const updatedLeads = leads.map((l) =>
          l.id === leadId
            ? {
                ...l,
                stage: targetStage,
                movedToStageAt: new Date().toISOString(),
                timeInStage: "Just now",
              }
            : l
        );
        onLeadsChange(updatedLeads);

        toast({
          title: "Lead Moved",
          description: `${lead.name} moved to ${STAGE_CONFIG[targetStage].label}`,
        });
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 min-h-[600px]">
        {STAGE_ORDER.map((stage) => (
          <KanbanColumn
            key={stage}
            stage={stage}
            leads={leadsByStage[stage]}
            selectedLeads={selectedLeads}
            onSelectLead={onSelectLead}
            onCallLead={onCallLead}
            onEmailLead={onEmailLead}
            onViewLead={onViewLead}
            onAddLead={() => onAddLead?.(stage)}
          />
        ))}
      </div>

      <DragOverlay>
        {activeLead ? (
          <div className="opacity-90">
            <LeadCard lead={activeLead} isDragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
