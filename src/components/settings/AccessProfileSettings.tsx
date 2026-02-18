import { useEffect, useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Shield, ShieldCheck, Eye, EyeOff, Lock, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { AccessProfile, AccessProfileService } from "@/services/access-profile.service";
import { AccessProfileForm } from "./AccessProfileForm";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AccessProfileSettings() {
    const { user } = useAuth();
    const [profiles, setProfiles] = useState<AccessProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [formOpen, setFormOpen] = useState(false);
    const [editingProfileId, setEditingProfileId] = useState<string | null>(null);

    const fetchProfiles = async () => {
        setLoading(true);
        try {
            const data = await AccessProfileService.getProfiles();
            setProfiles(data);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load access profiles");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfiles();
    }, []);

    const handleEdit = (profileId: string) => {
        setEditingProfileId(profileId);
        setFormOpen(true);
    };

    const handleDelete = async (profileId: string) => {
        if (!window.confirm("Are you sure you want to delete this profile? This action cannot be undone.")) {
            return;
        }

        try {
            await AccessProfileService.deleteProfile(profileId);
            toast.success("Access Profile deleted successfully");
            fetchProfiles();
        } catch (error) {
            toast.error("Failed to delete access profile");
        }
    };

    const renderCredentialValue = (key: string, value: any) => {
        if (typeof value === 'boolean') {
            return (
                <Badge variant={value ? "default" : "secondary"} className="text-[10px]">
                    {value ? "Active" : "Inactive"}
                </Badge>
            );
        }
        // Mask confidential usage
        if (key.toUpperCase().includes("SECRET") || key.toUpperCase().includes("TOKEN")) {
            return <span className="text-xs font-mono text-muted-foreground">••••••••</span>;
        }
        // Partial mask for IDs
        if (typeof value === 'string' && value.length > 4) {
            return <span className="text-xs font-mono text-muted-foreground">***{value.slice(-4)}</span>;
        }
        return <span className="text-xs font-mono text-muted-foreground">{String(value)}</span>;
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5" />
                            Access Profiles
                        </CardTitle>
                        <CardDescription>
                            Manage access configurations and credentials for users
                        </CardDescription>
                    </div>
                    {user?.is_superuser && (
                        <Button onClick={() => {
                            setEditingProfileId(null);
                            setFormOpen(true);
                        }}>
                            <Plus className="w-4 h-4 mr-2" />
                            Create Profile
                        </Button>
                    )}
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {loading ? (
                            <div className="text-center py-8 text-muted-foreground">
                                Loading profiles...
                            </div>
                        ) : profiles.length === 0 ? (
                            <div className="text-center py-12 border-2 border-dashed rounded-lg">
                                <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                <h3 className="font-medium text-lg">No Profiles Found</h3>
                                <p className="text-muted-foreground mb-4">
                                    {user?.is_superuser
                                        ? "Create your first access profile to get started"
                                        : "No access profiles have been created yet"}
                                </p>
                                {user?.is_superuser && (
                                    <Button onClick={() => {
                                        setEditingProfileId(null);
                                        setFormOpen(true);
                                    }}>
                                        Create Profile
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="grid gap-4 md:grid-cols-2">
                                {profiles.map((profile) => (
                                    <Card key={profile.id} className="overflow-hidden">
                                        <CardHeader className="bg-muted/50 pb-4">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <CardTitle className="text-base font-medium flex items-center gap-2">
                                                        {profile.name}
                                                        {profile.access_config?.access_level && (
                                                            <Badge variant="outline" className="capitalize">
                                                                {profile.access_config.access_level}
                                                            </Badge>
                                                        )}
                                                    </CardTitle>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Badge variant="secondary" className="font-mono text-[10px]">
                                                        {profile.id.slice(0, 8)}...
                                                    </Badge>
                                                    {user?.is_superuser && (
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                                    <MoreVertical className="h-4 w-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuItem onClick={() => handleEdit(profile.id)}>
                                                                    <Pencil className="mr-2 h-4 w-4" />
                                                                    Edit
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem
                                                                    className="text-destructive focus:text-destructive"
                                                                    onClick={() => handleDelete(profile.id)}
                                                                >
                                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                                    Delete
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    )}
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="pt-4 text-sm space-y-4">
                                            <div>
                                                <h4 className="font-medium text-xs text-muted-foreground mb-2 uppercase tracking-wide">
                                                    Access Config
                                                </h4>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <div className="flex items-center justify-between p-2 bg-muted/30 rounded ">
                                                        <span className="text-xs">View Access</span>
                                                        {profile.access_config?.is_view ? (
                                                            <Eye className="w-3 h-3 text-green-500" />
                                                        ) : (
                                                            <EyeOff className="w-3 h-3 text-muted-foreground" />
                                                        )}
                                                    </div>
                                                    <div className="flex items-center justify-between p-2 bg-muted/30 rounded">
                                                        <span className="text-xs">Edit Access</span>
                                                        {profile.access_config?.is_edit ? (
                                                            <Lock className="w-3 h-3 text-green-500" />
                                                        ) : (
                                                            <Lock className="w-3 h-3 text-muted-foreground" />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <h4 className="font-medium text-xs text-muted-foreground mb-2 uppercase tracking-wide">
                                                    Credentials
                                                </h4>
                                                <div className="space-y-1">
                                                    {Object.entries(profile.credentials || {}).map(([key, value]) => (
                                                        <div key={key} className="flex items-center justify-between text-xs py-1 border-b border-border/50 last:border-0">
                                                            <span className="text-muted-foreground max-w-[120px] truncate" title={key}>
                                                                {key.replace(/_/g, ' ')}
                                                            </span>
                                                            <div className="flex items-center">
                                                                {renderCredentialValue(key, value)}
                                                            </div>
                                                        </div>
                                                    ))}
                                                    {Object.keys(profile.credentials || {}).length === 0 && (
                                                        <div className="text-muted-foreground italic text-xs">No credentials configured</div>
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <AccessProfileForm
                open={formOpen}
                onOpenChange={setFormOpen}
                onSuccess={fetchProfiles}
                profileId={editingProfileId}
            />
        </div>
    );
}
