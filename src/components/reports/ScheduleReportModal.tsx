import { useState } from "react";
import { X, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ReportTemplate } from "@/lib/reports-data";
import { toast } from "@/hooks/use-toast";

interface ScheduleReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: ReportTemplate | null;
}

export function ScheduleReportModal({
  open,
  onOpenChange,
  template,
}: ScheduleReportModalProps) {
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'custom'>('weekly');
  const [time, setTime] = useState('09:00');
  const [timezone, setTimezone] = useState('America/New_York');
  const [dayOfWeek, setDayOfWeek] = useState('monday');
  const [dayOfMonth, setDayOfMonth] = useState('1');
  
  const [emailInput, setEmailInput] = useState('');
  const [recipients, setRecipients] = useState<string[]>(['marketing-team@company.com']);
  const [slackChannel, setSlackChannel] = useState('');
  
  const [formats, setFormats] = useState({
    PDF: true,
    PPTX: false,
  });

  const addRecipient = () => {
    if (emailInput && emailInput.includes('@')) {
      setRecipients(prev => [...prev, emailInput]);
      setEmailInput('');
    }
  };

  const removeRecipient = (email: string) => {
    setRecipients(prev => prev.filter(r => r !== email));
  };

  const handleSchedule = () => {
    toast({
      title: "Report scheduled",
      description: `${template?.name} will be delivered ${frequency}.`,
    });
    onOpenChange(false);
  };

  if (!template) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Schedule Report</DialogTitle>
          <DialogDescription>
            Configure automatic delivery for {template.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Schedule Frequency */}
          <div className="space-y-3">
            <Label>Schedule</Label>
            <RadioGroup
              value={frequency}
              onValueChange={(v) => setFrequency(v as any)}
              className="space-y-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="daily" id="daily" />
                <Label htmlFor="daily" className="font-normal">Daily</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="weekly" id="weekly" />
                <Label htmlFor="weekly" className="font-normal">
                  Weekly
                </Label>
                {frequency === 'weekly' && (
                  <Select value={dayOfWeek} onValueChange={setDayOfWeek}>
                    <SelectTrigger className="w-32 h-8 ml-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monday">Monday</SelectItem>
                      <SelectItem value="tuesday">Tuesday</SelectItem>
                      <SelectItem value="wednesday">Wednesday</SelectItem>
                      <SelectItem value="thursday">Thursday</SelectItem>
                      <SelectItem value="friday">Friday</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="monthly" id="monthly" />
                <Label htmlFor="monthly" className="font-normal">
                  Monthly
                </Label>
                {frequency === 'monthly' && (
                  <Select value={dayOfMonth} onValueChange={setDayOfMonth}>
                    <SelectTrigger className="w-20 h-8 ml-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1st</SelectItem>
                      <SelectItem value="15">15th</SelectItem>
                      <SelectItem value="last">Last day</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="custom" id="custom" />
                <Label htmlFor="custom" className="font-normal">Custom (cron)</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Time */}
          <div className="flex gap-3">
            <div className="space-y-2 flex-1">
              <Label>Time</Label>
              <Input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
            <div className="space-y-2 flex-1">
              <Label>Timezone</Label>
              <Select value={timezone} onValueChange={setTimezone}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="America/New_York">Eastern</SelectItem>
                  <SelectItem value="America/Chicago">Central</SelectItem>
                  <SelectItem value="America/Denver">Mountain</SelectItem>
                  <SelectItem value="America/Los_Angeles">Pacific</SelectItem>
                  <SelectItem value="UTC">UTC</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Recipients */}
          <div className="space-y-2">
            <Label>Email Recipients</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add email address"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addRecipient()}
              />
              <Button variant="outline" size="icon" onClick={addRecipient}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {recipients.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {recipients.map((email) => (
                  <Badge key={email} variant="secondary" className="gap-1">
                    {email}
                    <button onClick={() => removeRecipient(email)}>
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Slack */}
          <div className="space-y-2">
            <Label>Slack Channel (optional)</Label>
            <Input
              placeholder="#marketing-reports"
              value={slackChannel}
              onChange={(e) => setSlackChannel(e.target.value)}
            />
          </div>

          {/* Format */}
          <div className="space-y-2">
            <Label>Format</Label>
            <div className="flex gap-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="format-pdf"
                  checked={formats.PDF}
                  onCheckedChange={(checked) => 
                    setFormats(prev => ({ ...prev, PDF: !!checked }))
                  }
                />
                <label htmlFor="format-pdf" className="text-sm">PDF</label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="format-pptx"
                  checked={formats.PPTX}
                  onCheckedChange={(checked) => 
                    setFormats(prev => ({ ...prev, PPTX: !!checked }))
                  }
                />
                <label htmlFor="format-pptx" className="text-sm">PowerPoint</label>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleSchedule}>
              Schedule
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
