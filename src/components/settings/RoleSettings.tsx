import { useEffect, useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Users, Pencil, Trash2, Shield } from "lucide-react";
import { Role, RoleService } from "@/services/role.service";
import { RoleForm } from "./RoleForm";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export function RoleSettings() {
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [formOpen, setFormOpen] = useState(false);
    const [editingRoleId, setEditingRoleId] = useState<string | null>(null);

    const fetchRoles = async () => {
        setLoading(true);
        try {
            const data = await RoleService.getRoles();
            setRoles(data);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load roles");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRoles();
    }, []);

    const handleEdit = (id: string) => {
        setEditingRoleId(id);
        setFormOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this role?")) return;
        try {
            await RoleService.deleteRole(id);
            toast.success("Role deleted successfully");
            fetchRoles();
        } catch (error) {
            toast.error("Failed to delete role");
        }
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="w-5 h-5 text-primary" />
                            Roles
                        </CardTitle>
                        <CardDescription>
                            Define roles and group permissions for team members
                        </CardDescription>
                    </div>
                    <Button onClick={() => {
                        setEditingRoleId(null);
                        setFormOpen(true);
                    }}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Role
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-2">
                        {loading ? (
                            <div className="col-span-2 text-center py-8 text-muted-foreground">
                                Loading roles...
                            </div>
                        ) : roles.length === 0 ? (
                            <div className="col-span-2 text-center py-12 border-2 border-dashed rounded-lg">
                                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                                <h3 className="font-medium">No Roles Defined</h3>
                                <p className="text-sm text-muted-foreground">
                                    Create a role to start managing group permissions
                                </p>
                            </div>
                        ) : (
                            roles.map((role) => (
                                <Card key={role.id} className="relative overflow-hidden hover:border-primary/50 transition-colors">
                                    <CardHeader className="pb-3 pr-20">
                                        <CardTitle className="text-lg font-semibold">{role.name}</CardTitle>
                                        <CardDescription className="text-sm line-clamp-2">
                                            {role.description}
                                        </CardDescription>
                                        <div className="absolute top-4 right-4 flex gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="w-8 h-8 h-8"
                                                onClick={() => handleEdit(role.id)}
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="w-8 h-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                                onClick={() => handleDelete(role.id)}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-1.5 mt-2">
                                            {role.permissions?.slice(0, 5).map((p) => (
                                                <Badge key={p.id} variant="outline" className="text-[10px] font-mono whitespace-nowrap">
                                                    {p.resource}:{p.action}
                                                </Badge>
                                            ))}
                                            {role.permissions?.length > 5 && (
                                                <Badge variant="outline" className="text-[10px]">
                                                    +{role.permissions.length - 5} more
                                                </Badge>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                </CardContent>
            </Card>

            <RoleForm
                open={formOpen}
                onOpenChange={setFormOpen}
                onSuccess={fetchRoles}
                roleId={editingRoleId}
            />
        </div>
    );
}
