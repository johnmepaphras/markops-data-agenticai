import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { Phone, Mail, Eye, Clock, User, GripVertical } from "lucide-react";
import type { Lead } from "@/lib/leads-data";

interface LeadCardProps {
  lead: Lead;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  onCall?: (lead: Lead) => void;
  onEmail?: (lead: Lead) => void;
  onView?: (lead: Lead) => void;
  isDragging?: boolean;
}

const sourceIcons: Record<string, string> = {
  meta: "📱",
  google: "🔍",
  linkedin: "💼",
  website: "🌐",
  manual: "✍️",
};

const sourceLabels: Record<string, string> = {
  meta: "Meta Lead Ad",
  google: "Google Ads",
  linkedin: "LinkedIn",
  website: "Website Form",
  manual: "Manual Entry",
};

function getScoreBadge(score: number) {
  if (score >= 80) return { label: "Hot", variant: "destructive" as const, emoji: "🔥" };
  if (score >= 50) return { label: "Warm", variant: "warning" as const, emoji: "☀️" };
  if (score >= 20) return { label: "Cold", variant: "info" as const, emoji: "❄️" };
  return { label: "New", variant: "secondary" as const, emoji: "⚪" };
}

export function LeadCard({
  lead,
  isSelected = false,
  onSelect,
  onCall,
  onEmail,
  onView,
  isDragging = false,
}: LeadCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: lead.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const scoreBadge = getScoreBadge(lead.score);
  const dragging = isDragging || isSortableDragging;

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={cn(
        "p-3 cursor-grab active:cursor-grabbing transition-all duration-200 group",
        "hover:shadow-md hover:-translate-y-0.5 border",
        dragging && "opacity-50 shadow-lg scale-105 rotate-2",
        isSelected && "ring-2 ring-primary border-primary"
      )}
    >
      {/* Header with score and name */}
      <div className="flex items-start gap-2 mb-2">
        <div className="flex items-center gap-1">
          {onSelect && (
            <Checkbox
              checked={isSelected}
              onCheckedChange={() => onSelect(lead.id)}
              onClick={(e) => e.stopPropagation()}
              className="mr-1"
            />
          )}
          <div
            {...attributes}
            {...listeners}
            className="opacity-0 group-hover:opacity-100 transition-opacity cursor-grab"
          >
            <GripVertical className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant={scoreBadge.variant} className="text-xs px-1.5 py-0">
              {scoreBadge.emoji} {lead.score}
            </Badge>
            <span className="font-semibold text-sm text-foreground truncate">{lead.name}</span>
          </div>
          <p className="text-xs text-muted-foreground truncate">{lead.company}</p>
          <p className="text-xs text-muted-foreground truncate">{lead.title}</p>
        </div>
      </div>

      {/* Info rows */}
      <div className="space-y-1.5 mb-3 text-xs">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span>{sourceIcons[lead.source]}</span>
          <span className="truncate">{sourceLabels[lead.source]}</span>
        </div>
        {lead.assignedTo && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <User className="w-3 h-3" />
            <span className="truncate">{lead.assignedTo}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>{lead.timeInStage}</span>
        </div>
      </div>

      {/* Recent activity */}
      <div className="text-xs text-muted-foreground mb-3 p-2 bg-secondary/50 rounded">
        <span className="font-medium">Recent:</span> {lead.recentActivity}
      </div>

      {/* Quick actions */}
      <div className="flex items-center gap-1 pt-2 border-t border-border">
        <Button
          variant="ghost"
          size="sm"
          className="flex-1 h-7 text-xs"
          onClick={(e) => {
            e.stopPropagation();
            onCall?.(lead);
          }}
        >
          <Phone className="w-3 h-3" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="flex-1 h-7 text-xs"
          onClick={(e) => {
            e.stopPropagation();
            onEmail?.(lead);
          }}
        >
          <Mail className="w-3 h-3" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="flex-1 h-7 text-xs"
          onClick={(e) => {
            e.stopPropagation();
            onView?.(lead);
          }}
        >
          <Eye className="w-3 h-3" />
        </Button>
      </div>
    </Card>
  );
}
