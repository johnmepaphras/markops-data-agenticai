import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sun, Moon, Monitor, Save, Check } from "lucide-react";
import { AppPreferences, currencies, dateFormats } from "@/lib/settings-data";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface AppearanceSettingsProps {
  preferences: AppPreferences;
  onSave: (preferences: AppPreferences) => void;
}

export function AppearanceSettings({ preferences, onSave }: AppearanceSettingsProps) {
  const [formData, setFormData] = useState<AppPreferences>(preferences);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleChange = <K extends keyof AppPreferences>(field: K, value: AppPreferences[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    onSave(formData);
    setSaving(false);
    setSaved(true);
    toast.success("Preferences saved successfully");
    setTimeout(() => setSaved(false), 3000);
  };

  const themeOptions = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'auto', label: 'System', icon: Monitor },
  ];

  const homepageOptions = [
    { value: '/dashboard', label: 'Dashboard' },
    { value: '/budget', label: 'Budget Tracker' },
    { value: '/leads', label: 'Leads' },
    { value: '/social-calendar', label: 'Social Calendar' },
  ];

  const dateRangeOptions = [
    { value: 'last_7_days', label: 'Last 7 days' },
    { value: 'last_30_days', label: 'Last 30 days' },
    { value: 'this_month', label: 'This month' },
    { value: 'last_month', label: 'Last month' },
    { value: 'this_quarter', label: 'This quarter' },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Theme</CardTitle>
          <CardDescription>Choose your preferred color scheme</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={formData.theme}
            onValueChange={(value) => handleChange("theme", value as AppPreferences["theme"])}
            className="grid grid-cols-3 gap-4"
          >
            {themeOptions.map((option) => {
              const Icon = option.icon;
              const isSelected = formData.theme === option.value;
              return (
                <Label
                  key={option.value}
                  htmlFor={`theme-${option.value}`}
                  className={cn(
                    "flex flex-col items-center justify-center gap-2 rounded-lg border-2 p-4 cursor-pointer transition-all",
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <RadioGroupItem
                    value={option.value}
                    id={`theme-${option.value}`}
                    className="sr-only"
                  />
                  <Icon className={cn("w-6 h-6", isSelected && "text-primary")} />
                  <span className={cn("text-sm font-medium", isSelected && "text-primary")}>
                    {option.label}
                  </span>
                </Label>
              );
            })}
          </RadioGroup>

          {/* Theme Preview */}
          <div className="mt-6 rounded-lg border p-4">
            <p className="text-xs text-muted-foreground mb-2">Preview</p>
            <div className={cn(
              "rounded-lg p-4 space-y-2",
              formData.theme === 'light' ? "bg-white text-gray-900" :
              formData.theme === 'dark' ? "bg-gray-900 text-white" :
              "bg-card"
            )}>
              <div className="h-3 w-24 rounded bg-current opacity-80" />
              <div className="h-2 w-32 rounded bg-current opacity-40" />
              <div className="h-2 w-20 rounded bg-current opacity-40" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dashboard Customization</CardTitle>
          <CardDescription>Set your default views and preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Default Homepage</Label>
              <Select
                value={formData.defaultHomepage}
                onValueChange={(value) => handleChange("defaultHomepage", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {homepageOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Default Date Range</Label>
              <Select
                value={formData.defaultDateRange}
                onValueChange={(value) => handleChange("defaultDateRange", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {dateRangeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <p className="font-medium">Compact Mode</p>
              <p className="text-sm text-muted-foreground">
                Use a denser UI with smaller spacing
              </p>
            </div>
            <Switch
              checked={formData.compactMode}
              onCheckedChange={(checked) => handleChange("compactMode", checked)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data Display</CardTitle>
          <CardDescription>Configure how data is formatted</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Currency</Label>
              <Select
                value={formData.currency}
                onValueChange={(value) => handleChange("currency", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((curr) => (
                    <SelectItem key={curr.value} value={curr.value}>
                      {curr.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date Format</Label>
              <Select
                value={formData.dateFormat}
                onValueChange={(value) => handleChange("dateFormat", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {dateFormats.map((fmt) => (
                    <SelectItem key={fmt.value} value={fmt.value}>
                      {fmt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Number Format</Label>
              <Select
                value={formData.numberFormat}
                onValueChange={(value) => handleChange("numberFormat", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en-US">1,234.56 (US)</SelectItem>
                  <SelectItem value="de-DE">1.234,56 (EU)</SelectItem>
                  <SelectItem value="fr-FR">1 234,56 (FR)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Timezone Display</Label>
              <Select
                value={formData.timezoneDisplay}
                onValueChange={(value) => handleChange("timezoneDisplay", value as 'local' | 'utc')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="local">Local Time</SelectItem>
                  <SelectItem value="utc">UTC</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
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
              Save Preferences
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
