import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { AccessProfileService, CreateAccessProfilePayload, AccessProfileCredentials } from "@/services/access-profile.service";
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

interface AccessProfileFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
    profileId?: string | null;
}

export function AccessProfileForm({ open, onOpenChange, onSuccess, profileId }: AccessProfileFormProps) {
    const [name, setName] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Access Config State
    const [accessLevel, setAccessLevel] = useState("viewer");
    const [isEdit, setIsEdit] = useState(false);
    const [isView, setIsView] = useState(true);

    // Credentials State - Facebook
    const [isFbActive, setIsFbActive] = useState(false);
    const [fbAppId, setFbAppId] = useState("");
    const [fbAppSecret, setFbAppSecret] = useState("");
    const [fbAccessToken, setFbAccessToken] = useState("");

    // Credentials State - Google
    const [isGoogleActive, setIsGoogleActive] = useState(false);
    const [googleClientId, setGoogleClientId] = useState("");
    const [googleClientSecret, setGoogleClientSecret] = useState("");
    const [googleDevToken, setGoogleDevToken] = useState("");
    const [googleRefreshToken, setGoogleRefreshToken] = useState("");
    const [googleCustomerId, setGoogleCustomerId] = useState("");

    const isEditing = !!profileId;

    useEffect(() => {
        if (open && profileId) {
            loadProfile(profileId);
        } else if (open && !profileId) {
            resetForm();
        }
    }, [open, profileId]);

    const loadProfile = async (id: string) => {
        setIsLoading(true);
        try {
            const profile = await AccessProfileService.getProfile(id);
            setName(profile.name);
            setAccessLevel(profile.access_config.access_level || "viewer");
            setIsEdit(profile.access_config.is_edit || false);
            setIsView(profile.access_config.is_view || true);

            const creds = profile.credentials || {};
            setIsFbActive(creds.is_facebook_active || false);
            setFbAppId(creds.FACEBOOK_APP_ID || "");
            setFbAppSecret(creds.FACEBOOK_APP_SECRET || "");
            setFbAccessToken(creds.FACEBOOK_ACCESS_TOKEN || "");

            setIsGoogleActive(creds.is_google_active || false);
            setGoogleClientId(creds.GOOGLE_ADS_CLIENT_ID || "");
            setGoogleClientSecret(creds.GOOGLE_ADS_CLIENT_SECRET || "");
            setGoogleDevToken(creds.GOOGLE_ADS_DEVELOPER_TOKEN || "");
            setGoogleRefreshToken(creds.GOOGLE_ADS_REFRESH_TOKEN || "");
            setGoogleCustomerId(creds.GOOGLE_ADS_CUSTOMER_ID || "");
        } catch (error) {
            toast.error("Failed to load profile details");
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setName("");
        setAccessLevel("viewer");
        setIsEdit(false);
        setIsView(true);
        setIsFbActive(false);
        setFbAppId("");
        setFbAppSecret("");
        setFbAccessToken("");
        setIsGoogleActive(false);
        setGoogleClientId("");
        setGoogleClientSecret("");
        setGoogleDevToken("");
        setGoogleRefreshToken("");
        setGoogleCustomerId("");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const access_config = {
                access_level: accessLevel,
                is_edit: isEdit,
                is_view: isView,
            };

            const credentials: AccessProfileCredentials = {
                is_facebook_active: isFbActive,
                is_google_active: isGoogleActive,
            };

            if (isFbActive) {
                credentials.FACEBOOK_APP_ID = fbAppId;
                credentials.FACEBOOK_APP_SECRET = fbAppSecret;
                credentials.FACEBOOK_ACCESS_TOKEN = fbAccessToken;
            }

            if (isGoogleActive) {
                credentials.GOOGLE_ADS_CLIENT_ID = googleClientId;
                credentials.GOOGLE_ADS_CLIENT_SECRET = googleClientSecret;
                credentials.GOOGLE_ADS_DEVELOPER_TOKEN = googleDevToken;
                credentials.GOOGLE_ADS_REFRESH_TOKEN = googleRefreshToken;
                credentials.GOOGLE_ADS_CUSTOMER_ID = googleCustomerId;
            }

            const payload: CreateAccessProfilePayload = {
                name,
                access_config,
                credentials,
            };

            if (isEditing) {
                await AccessProfileService.updateProfile(profileId!, payload);
                toast.success("Access Profile updated successfully");
            } else {
                await AccessProfileService.createProfile(payload);
                toast.success("Access Profile created successfully");
            }

            onSuccess();
            onOpenChange(false);
            resetForm();

        } catch (error) {
            console.error(error);
            toast.error(isEditing ? "Failed to update profile" : "Failed to create profile");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] h-[80vh] flex flex-col p-0">
                <DialogHeader className="p-6 pb-2">
                    <DialogTitle>{isEditing ? "Edit Access Profile" : "Create Access Profile"}</DialogTitle>
                    <DialogDescription>
                        Configure access levels and integration credentials.
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1 px-6">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-20">Loading...</div>
                    ) : (
                        <form id="profile-form" onSubmit={handleSubmit} className="space-y-6 py-4">
                            {/* Basic Info */}
                            <div className="space-y-2">
                                <Label htmlFor="name">Profile Name</Label>
                                <Input
                                    id="name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g., Marketing Manager"
                                    required
                                />
                            </div>

                            <Separator />

                            {/* Access Configuration */}
                            <div className="space-y-4">
                                <h3 className="font-semibold text-sm">Access Configuration</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Access Level</Label>
                                        <Select value={accessLevel} onValueChange={setAccessLevel}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="admin">Admin</SelectItem>
                                                <SelectItem value="manager">Manager</SelectItem>
                                                <SelectItem value="editor">Editor</SelectItem>
                                                <SelectItem value="viewer">Viewer</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <div className="flex gap-6">
                                    <div className="flex items-center space-x-2">
                                        <Switch id="is-view" checked={isView} onCheckedChange={setIsView} />
                                        <Label htmlFor="is-view">Can View</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Switch id="is-edit" checked={isEdit} onCheckedChange={setIsEdit} />
                                        <Label htmlFor="is-edit">Can Edit</Label>
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            {/* Facebook Credentials */}
                            <div className="space-y-4 border rounded-lg p-4 bg-muted/20">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <h3 className="font-semibold text-sm">Facebook Ads</h3>
                                        <p className="text-sm text-muted-foreground">Configure Facebook Marketing API access</p>
                                    </div>
                                    <Switch checked={isFbActive} onCheckedChange={setIsFbActive} />
                                </div>

                                {isFbActive && (
                                    <div className="space-y-4 pt-2">
                                        <div className="space-y-2">
                                            <Label className="text-xs font-mono text-muted-foreground">FACEBOOK_APP_ID</Label>
                                            <Input
                                                value={fbAppId}
                                                onChange={(e) => setFbAppId(e.target.value)}
                                                placeholder="e.g., 123456789012345"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-mono text-muted-foreground">FACEBOOK_APP_SECRET</Label>
                                            <Input
                                                type="password"
                                                value={fbAppSecret}
                                                onChange={(e) => setFbAppSecret(e.target.value)}
                                                placeholder="e.g., a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-mono text-muted-foreground">FACEBOOK_ACCESS_TOKEN</Label>
                                            <Input
                                                type="password"
                                                value={fbAccessToken}
                                                onChange={(e) => setFbAccessToken(e.target.value)}
                                                placeholder="e.g., EAAB..."
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Google Credentials */}
                            <div className="space-y-4 border rounded-lg p-4 bg-muted/20">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <h3 className="font-semibold text-sm">Google Ads</h3>
                                        <p className="text-sm text-muted-foreground">Configure Google Ads API access</p>
                                    </div>
                                    <Switch checked={isGoogleActive} onCheckedChange={setIsGoogleActive} />
                                </div>

                                {isGoogleActive && (
                                    <div className="space-y-4 pt-2">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label className="text-xs font-mono text-muted-foreground">GOOGLE_ADS_CLIENT_ID</Label>
                                                <Input
                                                    value={googleClientId}
                                                    onChange={(e) => setGoogleClientId(e.target.value)}
                                                    placeholder="e.g., 1234567890-abcdefgh.apps.googleusercontent.com"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs font-mono text-muted-foreground">GOOGLE_ADS_CLIENT_SECRET</Label>
                                                <Input
                                                    type="password"
                                                    value={googleClientSecret}
                                                    onChange={(e) => setGoogleClientSecret(e.target.value)}
                                                    placeholder="e.g., GOCSPX-..."
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-mono text-muted-foreground">GOOGLE_ADS_DEVELOPER_TOKEN</Label>
                                            <Input
                                                type="password"
                                                value={googleDevToken}
                                                onChange={(e) => setGoogleDevToken(e.target.value)}
                                                placeholder="e.g., AbCdEfGhIjKlMnOpQrStUv"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-mono text-muted-foreground">GOOGLE_ADS_REFRESH_TOKEN</Label>
                                            <Input
                                                type="password"
                                                value={googleRefreshToken}
                                                onChange={(e) => setGoogleRefreshToken(e.target.value)}
                                                placeholder="e.g., 1//0abcdef..."
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs font-mono text-muted-foreground">GOOGLE_ADS_CUSTOMER_ID</Label>
                                            <Input
                                                value={googleCustomerId}
                                                onChange={(e) => setGoogleCustomerId(e.target.value)}
                                                placeholder="e.g., 123-456-7890"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </form>
                    )}
                </ScrollArea>

                <DialogFooter className="p-6 pt-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Cancel
                    </Button>
                    <Button type="submit" form="profile-form" disabled={isSubmitting || isLoading}>
                        {isSubmitting ? (isEditing ? "Updating..." : "Creating...") : (isEditing ? "Update Profile" : "Create Profile")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
