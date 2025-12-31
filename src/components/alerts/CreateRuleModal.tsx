import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { AlertRule } from "@/lib/alerts-data";

interface CreateRuleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateRule: (rule: Omit<AlertRule, 'id'>) => void;
  editingRule?: AlertRule | null;
}

export function CreateRuleModal({
  open,
  onOpenChange,
  onCreateRule,
  editingRule,
}: CreateRuleModalProps) {
  const [name, setName] = useState(editingRule?.name || '');
  const [category, setCategory] = useState(editingRule?.category || 'budget');
  const [entity, setEntity] = useState(editingRule?.trigger.entity || 'campaign');
  const [metric, setMetric] = useState(editingRule?.trigger.metric || 'budget_utilization');
  const [operator, setOperator] = useState(editingRule?.trigger.operator || 'greater_than');
  const [value, setValue] = useState(editingRule?.trigger.value?.toString() || '80');
  const [severity, setSeverity] = useState<'critical' | 'warning' | 'info'>(editingRule?.severity || 'warning');
  const [inApp, setInApp] = useState(editingRule?.notifications.inApp ?? true);
  const [email, setEmail] = useState(editingRule?.notifications.email ?? true);
  const [slack, setSlack] = useState(editingRule?.notifications.slack ?? false);
  const [sms, setSms] = useState(editingRule?.notifications.sms ?? false);
  const [emails, setEmails] = useState<string[]>(editingRule?.notificationTargets.emails || []);
  const [emailInput, setEmailInput] = useState('');
  const [slackChannel, setSlackChannel] = useState(editingRule?.notificationTargets.slackChannels?.[0] || '');

  const entityOptions = [
    { value: 'campaign', label: 'Campaign' },
    { value: 'budget', label: 'Budget' },
    { value: 'lead', label: 'Lead' },
    { value: 'social_post', label: 'Social Post' },
    { value: 'integration', label: 'Integration' },
  ];

  const metricOptions: Record<string, { value: string; label: string }[]> = {
    campaign: [
      { value: 'budget_utilization', label: 'Budget Utilization (%)' },
      { value: 'cpl', label: 'Cost Per Lead ($)' },
      { value: 'ctr', label: 'Click-Through Rate (%)' },
      { value: 'ctr_change', label: 'CTR Change (%)' },
      { value: 'roas', label: 'ROAS (x)' },
      { value: 'status', label: 'Status' },
    ],
    budget: [
      { value: 'utilization', label: 'Utilization (%)' },
      { value: 'daily_spend', label: 'Daily Spend ($)' },
      { value: 'remaining', label: 'Remaining ($)' },
    ],
    lead: [
      { value: 'response_time', label: 'Response Time (min)' },
      { value: 'score', label: 'Lead Score' },
      { value: 'days_in_stage', label: 'Days in Stage' },
    ],
    social_post: [
      { value: 'time_until_scheduled', label: 'Time Until Scheduled (min)' },
      { value: 'status', label: 'Status' },
      { value: 'engagement_rate', label: 'Engagement Rate (%)' },
    ],
    integration: [
      { value: 'connection_status', label: 'Connection Status' },
      { value: 'sync_delay', label: 'Sync Delay (min)' },
    ],
  };

  const operatorOptions = [
    { value: 'greater_than', label: 'is greater than' },
    { value: 'less_than', label: 'is less than' },
    { value: 'equals', label: 'equals' },
    { value: 'not_equals', label: 'does not equal' },
  ];

  const handleAddEmail = () => {
    if (emailInput && emailInput.includes('@') && !emails.includes(emailInput)) {
      setEmails([...emails, emailInput]);
      setEmailInput('');
    }
  };

  const handleRemoveEmail = (emailToRemove: string) => {
    setEmails(emails.filter((e) => e !== emailToRemove));
  };

  const handleSubmit = () => {
    const rule: Omit<AlertRule, 'id'> = {
      name,
      enabled: true,
      category,
      trigger: {
        entity,
        metric,
        operator,
        value: isNaN(Number(value)) ? value : Number(value),
      },
      conditions: [],
      severity,
      notifications: { inApp, email, slack, sms },
      notificationTargets: {
        emails: email ? emails : [],
        slackChannels: slack && slackChannel ? [slackChannel] : [],
      },
    };
    onCreateRule(rule);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingRule ? 'Edit Alert Rule' : 'Create Alert Rule'}</DialogTitle>
          <DialogDescription>
            Configure when you want to be notified
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Rule Name */}
          <div className="space-y-2">
            <Label htmlFor="rule-name">Rule Name</Label>
            <Input
              id="rule-name"
              placeholder="e.g., High CPL Warning"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Trigger Configuration */}
          <div className="space-y-4">
            <Label>Trigger</Label>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">When</Label>
                <Select value={entity} onValueChange={setEntity}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {entityOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Metric</Label>
                <Select value={metric} onValueChange={setMetric}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(metricOptions[entity] || []).map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Condition</Label>
                <Select value={operator} onValueChange={setOperator}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {operatorOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Value</Label>
                <Input
                  placeholder="80"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Severity */}
          <div className="space-y-3">
            <Label>Severity</Label>
            <RadioGroup value={severity} onValueChange={(v) => setSeverity(v as any)} className="flex gap-4">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="critical" id="sev-critical" />
                <Label htmlFor="sev-critical" className="flex items-center gap-2 cursor-pointer">
                  <Badge variant="critical">Critical</Badge>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="warning" id="sev-warning" />
                <Label htmlFor="sev-warning" className="flex items-center gap-2 cursor-pointer">
                  <Badge variant="warning">Warning</Badge>
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="info" id="sev-info" />
                <Label htmlFor="sev-info" className="flex items-center gap-2 cursor-pointer">
                  <Badge variant="info">Info</Badge>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Notifications */}
          <div className="space-y-3">
            <Label>Notifications</Label>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox id="notify-inapp" checked={inApp} onCheckedChange={(c) => setInApp(!!c)} />
                <Label htmlFor="notify-inapp" className="text-sm cursor-pointer">In-app notification</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="notify-email" checked={email} onCheckedChange={(c) => setEmail(!!c)} />
                <Label htmlFor="notify-email" className="text-sm cursor-pointer">Email</Label>
              </div>
              {email && (
                <div className="ml-6 space-y-2">
                  <div className="flex gap-2">
                    <Input
                      placeholder="email@example.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddEmail()}
                    />
                    <Button type="button" variant="outline" onClick={handleAddEmail}>
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {emails.map((em) => (
                      <Badge key={em} variant="secondary" className="gap-1">
                        {em}
                        <X
                          className="w-3 h-3 cursor-pointer"
                          onClick={() => handleRemoveEmail(em)}
                        />
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-center space-x-2">
                <Checkbox id="notify-slack" checked={slack} onCheckedChange={(c) => setSlack(!!c)} />
                <Label htmlFor="notify-slack" className="text-sm cursor-pointer">Slack</Label>
              </div>
              {slack && (
                <div className="ml-6">
                  <Input
                    placeholder="#marketing-alerts"
                    value={slackChannel}
                    onChange={(e) => setSlackChannel(e.target.value)}
                  />
                </div>
              )}
              <div className="flex items-center space-x-2">
                <Checkbox id="notify-sms" checked={sms} onCheckedChange={(c) => setSms(!!c)} />
                <Label htmlFor="notify-sms" className="text-sm cursor-pointer">SMS (Critical only)</Label>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!name}>
            {editingRule ? 'Update Rule' : 'Create Rule'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
