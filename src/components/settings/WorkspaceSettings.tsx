import { useState } from "react";
import { ClientService } from "@/services/client.service";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Building2, Save, Check } from "lucide-react";
import { toast } from "sonner";

interface WorkspaceForm {
  name: string;
  slug: string;
  is_active: boolean;
}

export function WorkspaceSettings() {
  const [formData, setFormData] = useState<WorkspaceForm>({
    name: "",
    slug: "",
    is_active: true,
  });

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const generateSlug = (value: string) =>
    value
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

  const handleNameChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      name: value,
      slug: prev.slug || generateSlug(value),
    }));
    setSaved(false);
  };

  const handleSlugChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      slug: generateSlug(value),
    }));
    setSaved(false);
  };

  const handleToggle = (checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      is_active: checked,
    }));
    setSaved(false);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error("Workspace name is required");
      return;
    }

    if (!formData.slug.trim()) {
      toast.error("Workspace slug is required");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: formData.name,
        slug: formData.slug,
        is_active: formData.is_active,
      };

      console.log("Workspace Payload 👉", payload);

      await ClientService.createClient(payload);

      setSaved(true);
      toast.success("Workspace created successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save workspace");
    } finally {
      setSaving(false);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  return (
    <div className="space-y-6 relative">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            Workspace Information
          </CardTitle>
          <CardDescription>
            Create and manage your workspace
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Workspace Name</Label>
            <Input
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="My Company"
            />
          </div>

          <div className="space-y-2">
            <Label>Workspace Slug</Label>
            <Input
              value={formData.slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              placeholder="my-company"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <p className="font-medium">Active Workspace</p>
              <p className="text-xs text-muted-foreground">
                Turn off to deactivate this workspace
              </p>
            </div>

            <Switch
              checked={formData.is_active}
              onCheckedChange={handleToggle}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
  {/* Sticky / Fixed Save Button */}
<div className="fixed bottom-6 right-6 z-[9999]">
  <Button
    type="button"
    onClick={handleSave}
    disabled={saving}
    className="shadow-lg"
  >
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
        Save Workspace
      </>
    )}
  </Button>
</div>


      </div>
    </div>
  );
}
