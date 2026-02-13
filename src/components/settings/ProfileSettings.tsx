import { useEffect, useRef, useState } from "react";
import { UserService } from "@/services/user.service";
import { useAuth } from "@/lib/auth-context";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Camera, Save, Check } from "lucide-react";
import { toast } from "sonner";

interface FormState {
  name: string;
  email: string;
  client_id: string | null;
}

export function ProfileSettings() {
  const [formData, setFormData] = useState<FormState>({
    name: "",
    email: "",
    client_id: null,
  });

  const [userId, setUserId] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const { refreshUser } = useAuth();

  useEffect(() => {
    (async () => {
      try {
        const me = await UserService.getMe();

        setUserId(me.id);
        setFormData({
          name: me.full_name ?? "",
          email: me.email ?? "",
          client_id: me.client_id ?? null,
        });

        const img = await UserService.getProfileImage(me.id);
        setAvatarUrl(img.blob_url ?? null);
      } catch {
        toast.error("Failed to load profile");
      }
    })();
  }, []);

  const handleImageChange = async (file: File) => {
    if (!userId) return;

    // instant preview
    const previewUrl = URL.createObjectURL(file);
    setAvatarUrl(previewUrl);

    try {
      await UserService.uploadProfileImage(userId, file);

      // fetch latest image from backend
      const img = await UserService.getProfileImage(userId);

      setAvatarUrl(img.blob_url ?? null);

      toast.success("Profile image updated");
    } catch {
      toast.error("Image upload failed");
      setAvatarUrl(null);
    }
  };

  // const handleImageSelect = (file: File) => {
  //   setSelectedFile(file);
  //   setAvatarUrl(URL.createObjectURL(file)); // preview
  // };

  const handleChange = (field: keyof FormState, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await UserService.updateMe({
        full_name: formData.name,
        email: formData.email,
        client_id: formData.client_id ?? undefined,
      });

      await refreshUser();

      setSaved(true);
      toast.success("Profile updated");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Update your personal details</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="w-20 h-20">
                {avatarUrl ? (
                  <AvatarImage src={avatarUrl} alt="Profile" />
                ) : (
                  <AvatarFallback>
                    {getInitials(formData.name || "U")}
                  </AvatarFallback>
                )}
              </Avatar>


              <Button
                size="icon"
                variant="secondary"
                className="absolute bottom-0 right-0 h-7 w-7 rounded-full"
                onClick={() => fileRef.current?.click()}
              >
                <Camera className="w-3.5 h-3.5" />
              </Button>

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) =>
                  e.target.files && handleImageChange(e.target.files[0])
                }
              />
            </div>
          </div>
          {/* Name & Email */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button
          type="button"
          onClick={handleSave}
          disabled={saving}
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
              Save Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
