import { useEffect, useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Shield, Search } from "lucide-react";
import { Permission, PermissionService } from "@/services/permission.service";
import { PermissionForm } from "./PermissionForm";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export function PermissionSettings() {
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const [loading, setLoading] = useState(true);
    const [formOpen, setFormOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const fetchPermissions = async () => {
        setLoading(true);
        try {
            const data = await PermissionService.getPermissions();
            setPermissions(data);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load permissions");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPermissions();
    }, []);

    const filteredPermissions = permissions.filter(p =>
        p.resource.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getActionBadge = (action: string) => {
        switch (action.toLowerCase()) {
            case 'read': return <Badge variant="secondary" className="bg-blue-100 text-blue-700">Read</Badge>;
            case 'write': return <Badge variant="secondary" className="bg-green-100 text-green-700">Write</Badge>;
            case 'delete': return <Badge variant="destructive">Delete</Badge>;
            case 'view': return <Badge variant="secondary" className="bg-purple-100 text-purple-700">View</Badge>;
            default: return <Badge variant="outline">{action}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="w-5 h-5 text-primary" />
                            Permissions
                        </CardTitle>
                        <CardDescription>
                            Granular access control points for system resources
                        </CardDescription>
                    </div>
                    <Button onClick={() => setFormOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Permission
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Search permissions..."
                                className="pl-9"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        {loading ? (
                            <div className="text-center py-8 text-muted-foreground">
                                Loading permissions...
                            </div>
                        ) : filteredPermissions.length === 0 ? (
                            <div className="text-center py-12 border rounded-lg bg-muted/10">
                                <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                                <h3 className="font-medium">No Permissions Found</h3>
                                <p className="text-sm text-muted-foreground">
                                    {searchQuery ? "Try a different search term" : "Create your first permission to get started"}
                                </p>
                            </div>
                        ) : (
                            <div className="border rounded-md">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b bg-muted/50">
                                            <th className="text-left p-3 font-medium">Resource</th>
                                            <th className="text-left p-3 font-medium">Action</th>
                                            <th className="text-left p-3 font-medium">Description</th>
                                            <th className="text-left p-3 font-medium">Created At</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredPermissions.map((p) => (
                                            <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                                                <td className="p-3 font-mono text-xs">{p.resource}</td>
                                                <td className="p-3">{getActionBadge(p.action)}</td>
                                                <td className="p-3 text-muted-foreground">{p.description}</td>
                                                <td className="p-3 text-xs text-muted-foreground">
                                                    {new Date(p.created_at).toLocaleDateString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <PermissionForm
                open={formOpen}
                onOpenChange={setFormOpen}
                onSuccess={fetchPermissions}
            />
        </div>
    );
}
