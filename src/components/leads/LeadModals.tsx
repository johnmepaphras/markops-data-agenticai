import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import { Phone, Mail, Building2, User, Clock, Tag, Activity } from "lucide-react";
import type { Lead } from "@/lib/leads-data";
import { STAGE_CONFIG } from "@/lib/leads-data";

interface LeadModalsProps {
  lead: Lead | null;
  modalType: "call" | "email" | "view" | null;
  onClose: () => void;
  onAction?: (lead: Lead, type: string, data?: unknown) => void;
}

const sourceLabels: Record<string, string> = {
  meta: "Meta Lead Ad",
  google: "Google Ads",
  linkedin: "LinkedIn",
  website: "Website Form",
  manual: "Manual Entry",
};

export function LeadModals({ lead, modalType, onClose, onAction }: LeadModalsProps) {
  const [notes, setNotes] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!lead) return null;

  const handleCallSubmit = async () => {
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 1000));
    onAction?.(lead, "call", { notes });
    setNotes("");
    setIsSubmitting(false);
    onClose();
  };

  const handleEmailSubmit = async () => {
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 1000));
    onAction?.(lead, "email", { body: emailBody });
    setEmailBody("");
    setIsSubmitting(false);
    onClose();
  };

  const stageConfig = STAGE_CONFIG[lead.stage];

  return (
    <>
      {/* Call Modal */}
      <Dialog open={modalType === "call"} onOpenChange={() => onClose()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Phone className="w-5 h-5 text-primary" />
              Call {lead.name}
            </DialogTitle>
            <DialogDescription>
              {lead.company} • {lead.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-secondary/50">
              <p className="text-sm font-medium text-foreground">{lead.phone}</p>
              <p className="text-xs text-muted-foreground">{lead.email}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="call-notes">Call Notes</Label>
              <Textarea
                id="call-notes"
                placeholder="Add notes about the call..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleCallSubmit} disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Log Call"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Email Modal */}
      <Dialog open={modalType === "email"} onOpenChange={() => onClose()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary" />
              Email {lead.name}
            </DialogTitle>
            <DialogDescription>
              To: {lead.email}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-secondary/50">
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Subject:</span> Following up on your interest in our platform
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email-body">Email Body</Label>
              <Textarea
                id="email-body"
                placeholder="Write your email message..."
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                rows={6}
                defaultValue={`Hi ${lead.name.split(" ")[0]},\n\nThank you for your interest in our marketing analytics platform.\n\nBest regards`}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleEmailSubmit} disabled={isSubmitting}>
              {isSubmitting ? "Sending..." : "Send Email"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Modal */}
      <Dialog open={modalType === "view"} onOpenChange={() => onClose()}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                {lead.name.split(" ").map((n) => n[0]).join("")}
              </div>
              <div>
                <DialogTitle className="text-xl">{lead.name}</DialogTitle>
                <DialogDescription>
                  {lead.title} at {lead.company}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-6">
              {/* Score and Stage */}
              <div className="flex items-center gap-3">
                <Badge
                  variant={lead.score >= 80 ? "destructive" : lead.score >= 50 ? "warning" : "secondary"}
                  className="text-sm px-3 py-1"
                >
                  Score: {lead.score}
                </Badge>
                <Badge variant="outline" className={stageConfig.bgColor}>
                  <span className={`w-2 h-2 rounded-full mr-2 ${stageConfig.color}`} />
                  {stageConfig.label}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  ${lead.value.toLocaleString()} potential value
                </span>
              </div>

              <Separator />

              {/* Contact Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>{lead.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{lead.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Building2 className="w-4 h-4 text-muted-foreground" />
                    <span>{lead.company}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span>{lead.assignedTo || "Unassigned"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>In stage: {lead.timeInStage}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Activity className="w-4 h-4 text-muted-foreground" />
                    <span>Source: {sourceLabels[lead.source]}</span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              {lead.tags.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Tag className="w-4 h-4 text-muted-foreground" />
                      Tags
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {lead.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Activity Timeline */}
              <Separator />
              <div className="space-y-3">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <Activity className="w-4 h-4 text-muted-foreground" />
                  Activity Timeline
                </h4>
                <div className="space-y-3">
                  {lead.activities.map((activity, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50"
                    >
                      <div className="w-2 h-2 rounded-full bg-primary mt-1.5" />
                      <div className="flex-1">
                        <p className="text-sm">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button onClick={() => onAction?.(lead, "edit")}>
              Edit Lead
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
