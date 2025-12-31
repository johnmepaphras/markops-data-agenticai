import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2, Camera, Palette, Save, Check } from "lucide-react";
import { toast } from "sonner";

interface WorkspaceSettingsProps {
  workspace: {
    name: string;
    type: string;
    logo?: string;
    primaryColor: string;
    website?: string;
  };
  onSave: (workspace: any) => void;
}

export function WorkspaceSettings({ workspace, onSave }: WorkspaceSettingsProps) {
  const [formData, setFormData] = useState(workspace);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    onSave(formData);
    setSaving(false);
    setSaved(true);
    toast.success("Workspace settings saved");
    setTimeout(() => setSaved(false), 3000);
  };

  const workspaceTypes = [
    { value: 'in-house', label: 'In-House Marketing Team' },
    { value: 'agency', label: 'Marketing Agency' },
    { value: 'consultant', label: 'Freelance/Consultant' },
    { value: 'enterprise', label: 'Enterprise' },
  ];

  const colorPresets = [
    { value: '#2D9CDB', label: 'Ocean Blue' },
    { value: '#27AE60', label: 'Emerald Green' },
    { value: '#9B51E0', label: 'Royal Purple' },
    { value: '#F2994A', label: 'Sunset Orange' },
    { value: '#EB5757', label: 'Coral Red' },
    { value: '#219EBC', label: 'Teal' },
  ];

  return (
    <div className="space-y-6">
      {/* Workspace Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Workspace Information
          </CardTitle>
          <CardDescription>Configure your workspace settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="w-16 h-16">
                <AvatarImage src={formData.logo} />
                <AvatarFallback className="text-lg bg-primary text-primary-foreground">
                  {formData.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Button
                size="icon"
                variant="secondary"
                className="absolute bottom-0 right-0 h-6 w-6 rounded-full"
              >
                <Camera className="w-3 h-3" />
              </Button>
            </div>
            <div>
              <p className="text-sm font-medium">Workspace Logo</p>
              <p className="text-xs text-muted-foreground">
                PNG, JPG or SVG. Max 1MB.
              </p>
            </div>
          </div>

          {/* Name & Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workspace-name">Workspace Name</Label>
              <Input
                id="workspace-name"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Workspace Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => handleChange("type", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {workspaceTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Website */}
          <div className="space-y-2">
            <Label htmlFor="website">Company Website</Label>
            <Input
              id="website"
              type="url"
              placeholder="https://yourcompany.com"
              value={formData.website || ""}
              onChange={(e) => handleChange("website", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Branding */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5" />
            Branding
          </CardTitle>
          <CardDescription>Customize the look and feel of your workspace</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <Label>Primary Color</Label>
            <div className="flex flex-wrap gap-3">
              {colorPresets.map((color) => (
                <button
                  key={color.value}
                  className={`w-10 h-10 rounded-lg border-2 transition-all ${
                    formData.primaryColor === color.value
                      ? "border-foreground scale-110"
                      : "border-transparent hover:scale-105"
                  }`}
                  style={{ backgroundColor: color.value }}
                  onClick={() => handleChange("primaryColor", color.value)}
                  title={color.label}
                />
              ))}
              <div className="relative">
                <Input
                  type="color"
                  value={formData.primaryColor}
                  onChange={(e) => handleChange("primaryColor", e.target.value)}
                  className="w-10 h-10 p-1 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="rounded-lg border p-4">
            <p className="text-xs text-muted-foreground mb-2">Preview</p>
            <div className="space-y-2">
              <div
                className="h-8 w-32 rounded"
                style={{ backgroundColor: formData.primaryColor }}
              />
              <button
                className="px-4 py-2 rounded text-white text-sm font-medium"
                style={{ backgroundColor: formData.primaryColor }}
              >
                Sample Button
              </button>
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
              Save Workspace Settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
