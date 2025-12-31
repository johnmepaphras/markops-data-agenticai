import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Bell, Mail, MessageSquare, Smartphone, Clock, Save, Check, Volume2 } from "lucide-react";
import { NotificationPreferences } from "@/lib/settings-data";
import { toast } from "sonner";

interface NotificationSettingsProps {
  preferences: NotificationPreferences;
  onSave: (preferences: NotificationPreferences) => void;
}

const categories = [
  { id: 'budget', label: 'Budget Alerts', description: 'Spending and pacing notifications' },
  { id: 'campaign', label: 'Campaign Alerts', description: 'Performance and status updates' },
  { id: 'lead', label: 'Lead Alerts', description: 'New leads and follow-up reminders' },
  { id: 'social', label: 'Social Alerts', description: 'Post scheduling and compliance' },
  { id: 'system', label: 'System Alerts', description: 'Integrations and platform status' },
];

export function NotificationSettings({ preferences, onSave }: NotificationSettingsProps) {
  const [formData, setFormData] = useState<NotificationPreferences>(preferences);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleInAppChange = (
    category: string,
    type: 'critical' | 'warning' | 'info' | 'sound',
    value: boolean
  ) => {
    setFormData((prev) => ({
      ...prev,
      inApp: {
        ...prev.inApp,
        [category]: {
          ...prev.inApp[category],
          [type]: value,
        },
      },
    }));
    setSaved(false);
  };

  const handleEmailChange = <K extends keyof NotificationPreferences['email']>(
    field: K,
    value: NotificationPreferences['email'][K]
  ) => {
    setFormData((prev) => ({
      ...prev,
      email: { ...prev.email, [field]: value },
    }));
    setSaved(false);
  };

  const handleSlackChange = <K extends keyof NotificationPreferences['slack']>(
    field: K,
    value: NotificationPreferences['slack'][K]
  ) => {
    setFormData((prev) => ({
      ...prev,
      slack: { ...prev.slack, [field]: value },
    }));
    setSaved(false);
  };

  const handlePushChange = <K extends keyof NotificationPreferences['push']>(
    field: K,
    value: NotificationPreferences['push'][K]
  ) => {
    setFormData((prev) => ({
      ...prev,
      push: { ...prev.push, [field]: value },
    }));
    setSaved(false);
  };

  const handleQuietHoursChange = <K extends keyof NotificationPreferences['quietHours']>(
    field: K,
    value: NotificationPreferences['quietHours'][K]
  ) => {
    setFormData((prev) => ({
      ...prev,
      quietHours: { ...prev.quietHours, [field]: value },
    }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    onSave(formData);
    setSaving(false);
    setSaved(true);
    toast.success("Notification preferences saved");
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* In-App Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            In-App Notifications
          </CardTitle>
          <CardDescription>Configure which alerts you see in the app</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Category</TableHead>
                <TableHead className="text-center">
                  <Badge variant="critical" className="text-xs">Critical</Badge>
                </TableHead>
                <TableHead className="text-center">
                  <Badge variant="warning" className="text-xs">Warning</Badge>
                </TableHead>
                <TableHead className="text-center">
                  <Badge variant="info" className="text-xs">Info</Badge>
                </TableHead>
                <TableHead className="text-center">
                  <Volume2 className="w-4 h-4 mx-auto" />
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((cat) => (
                <TableRow key={cat.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{cat.label}</p>
                      <p className="text-xs text-muted-foreground">{cat.description}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={formData.inApp[cat.id]?.critical ?? true}
                      onCheckedChange={(v) => handleInAppChange(cat.id, 'critical', v)}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={formData.inApp[cat.id]?.warning ?? true}
                      onCheckedChange={(v) => handleInAppChange(cat.id, 'warning', v)}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={formData.inApp[cat.id]?.info ?? false}
                      onCheckedChange={(v) => handleInAppChange(cat.id, 'info', v)}
                    />
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={formData.inApp[cat.id]?.sound ?? false}
                      onCheckedChange={(v) => handleInAppChange(cat.id, 'sound', v)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Email Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Email Notifications
          </CardTitle>
          <CardDescription>Configure email alerts and digests</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <p className="font-medium">Enable Email Notifications</p>
              <p className="text-sm text-muted-foreground">
                Receive alerts via email
              </p>
            </div>
            <Switch
              checked={formData.email.enabled}
              onCheckedChange={(v) => handleEmailChange('enabled', v)}
            />
          </div>

          {formData.email.enabled && (
            <>
              <div className="space-y-2">
                <Label>Email Address</Label>
                <Input
                  type="email"
                  value={formData.email.address}
                  onChange={(e) => handleEmailChange('address', e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex-1">
                  <p className="font-medium">Daily Digest</p>
                  <p className="text-sm text-muted-foreground">
                    Bundle non-critical alerts into a daily summary
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Select
                    value={formData.email.dailyDigestTime}
                    onValueChange={(v) => handleEmailChange('dailyDigestTime', v)}
                    disabled={!formData.email.dailyDigest}
                  >
                    <SelectTrigger className="w-[100px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="07:00">7:00 AM</SelectItem>
                      <SelectItem value="08:00">8:00 AM</SelectItem>
                      <SelectItem value="09:00">9:00 AM</SelectItem>
                    </SelectContent>
                  </Select>
                  <Switch
                    checked={formData.email.dailyDigest}
                    onCheckedChange={(v) => handleEmailChange('dailyDigest', v)}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="font-medium">Instant Critical Alerts</p>
                  <p className="text-sm text-muted-foreground">
                    Receive critical alerts immediately
                  </p>
                </div>
                <Switch
                  checked={formData.email.instantCritical}
                  onCheckedChange={(v) => handleEmailChange('instantCritical', v)}
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Slack Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Slack Notifications
          </CardTitle>
          <CardDescription>Send alerts to your Slack workspace</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {formData.slack.connected ? (
            <>
              <div className="flex items-center justify-between rounded-lg border p-4 bg-success/5 border-success/20">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-success" />
                  <div>
                    <p className="font-medium">Connected to Slack</p>
                    <p className="text-sm text-muted-foreground">Workspace connected</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">Disconnect</Button>
              </div>

              <div className="space-y-2">
                <Label>Channel</Label>
                <Input
                  value={formData.slack.channel}
                  onChange={(e) => handleSlackChange('channel', e.target.value)}
                  placeholder="#marketing-alerts"
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="font-medium">Mention me in alerts</p>
                  <p className="text-sm text-muted-foreground">
                    Tag you in Slack messages
                  </p>
                </div>
                <Switch
                  checked={formData.slack.mentionMe}
                  onCheckedChange={(v) => handleSlackChange('mentionMe', v)}
                />
              </div>
            </>
          ) : (
            <div className="text-center py-6">
              <MessageSquare className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-3">
                Connect your Slack workspace to receive alerts
              </p>
              <Button>Connect Slack</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Push Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="w-5 h-5" />
            Mobile Push Notifications
          </CardTitle>
          <CardDescription>Receive notifications on your mobile device</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <p className="font-medium">Enable Push Notifications</p>
              <p className="text-sm text-muted-foreground">
                Receive alerts on your mobile device
              </p>
            </div>
            <Switch
              checked={formData.push.enabled}
              onCheckedChange={(v) => handlePushChange('enabled', v)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Quiet Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Quiet Hours
          </CardTitle>
          <CardDescription>Silence non-critical notifications during specific times</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <p className="font-medium">Enable Quiet Hours</p>
              <p className="text-sm text-muted-foreground">
                Don't send notifications during these hours
              </p>
            </div>
            <Switch
              checked={formData.quietHours.enabled}
              onCheckedChange={(v) => handleQuietHoursChange('enabled', v)}
            />
          </div>

          {formData.quietHours.enabled && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>From</Label>
                  <Select
                    value={formData.quietHours.from}
                    onValueChange={(v) => handleQuietHoursChange('from', v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 24 }, (_, i) => {
                        const hour = i.toString().padStart(2, '0');
                        return (
                          <SelectItem key={hour} value={`${hour}:00`}>
                            {hour}:00
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>To</Label>
                  <Select
                    value={formData.quietHours.to}
                    onValueChange={(v) => handleQuietHoursChange('to', v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 24 }, (_, i) => {
                        const hour = i.toString().padStart(2, '0');
                        return (
                          <SelectItem key={hour} value={`${hour}:00`}>
                            {hour}:00
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="font-medium">Exception: Critical Alerts</p>
                  <p className="text-sm text-muted-foreground">
                    Always notify for critical alerts
                  </p>
                </div>
                <Switch
                  checked={formData.quietHours.exceptCritical}
                  onCheckedChange={(v) => handleQuietHoursChange('exceptCritical', v)}
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            "Saving..."
          ) : saved ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Saved
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Notification Preferences
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
