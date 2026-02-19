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
import { RoleService, CreateRolePayload, Role } from "@/services/role.service";
import { Permission, PermissionService } from "@/services/permission.service";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";

interface RoleFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
    roleId?: string | null;
}

export function RoleForm({ open, onOpenChange, onSuccess, roleId }: RoleFormProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
    const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const isEditing = !!roleId;

    useEffect(() => {
        if (open) {
            fetchPermissions();
            if (roleId) {
                loadRole(roleId);
            } else {
                resetForm();
            }
        }
    }, [open, roleId]);

    const fetchPermissions = async () => {
        try {
            const data = await PermissionService.getPermissions();
            setAllPermissions(data);
        } catch (error) {
            toast.error("Failed to load permissions list");
        }
    };

    const loadRole = async (id: string) => {
        setIsLoading(true);
        try {
            const role = await RoleService.getRole(id);
            setName(role.name);
            setDescription(role.description);
            setSelectedPermissions(role.permissions.map(p => p.id));
        } catch (error) {
            toast.error("Failed to load role details");
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setName("");
        setDescription("");
        setSelectedPermissions([]);
    };

    const togglePermission = (id: string) => {
        setSelectedPermissions(prev =>
            prev.includes(id)
                ? prev.filter(pId => pId !== id)
                : [...prev, id]
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedPermissions.length === 0) {
            toast.error("Please select at least one permission");
            return;
        }

        setIsSubmitting(true);
        try {
            const payload: CreateRolePayload = {
                name,
                description,
                permission_ids: selectedPermissions
            };

            if (isEditing) {
                await RoleService.updateRole(roleId, payload);
                toast.success("Role updated successfully");
            } else {
                await RoleService.createRole(payload);
                toast.success("Role created successfully");
            }

            onSuccess();
            onOpenChange(false);
        } catch (error) {
            toast.error(isEditing ? "Failed to update role" : "Failed to create role");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] h-[80vh] flex flex-col p-0">
                <DialogHeader className="p-6 pb-2">
                    <DialogTitle>{isEditing ? "Edit Role" : "Create Role"}</DialogTitle>
                    <DialogDescription>
                        Roles define a set of permissions that can be assigned to users.
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1 px-6">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-20">Loading...</div>
                    ) : (
                        <form id="role-form" onSubmit={handleSubmit} className="space-y-6 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="role-name">Role Name</Label>
                                <Input
                                    id="role-name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g., Content Manager"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="role-description">Description</Label>
                                <Input
                                    id="role-description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Describe the purpose of this role"
                                    required
                                />
                            </div>

                            <div className="space-y-3">
                                <Label>Permissions</Label>
                                <div className="border rounded-md divide-y overflow-hidden">
                                    {allPermissions.length === 0 ? (
                                        <div className="p-4 text-center text-sm text-muted-foreground italic">
                                            No permissions available. Create some first.
                                        </div>
                                    ) : (
                                        allPermissions.map((p) => (
                                            <div key={p.id} className="flex items-start gap-3 p-3 hover:bg-muted/30 transition-colors">
                                                <Checkbox
                                                    id={`perm-${p.id}`}
                                                    checked={selectedPermissions.includes(p.id)}
                                                    onCheckedChange={() => togglePermission(p.id)}
                                                    className="mt-1"
                                                />
                                                <div className="grid gap-1.5 leading-none">
                                                    <label
                                                        htmlFor={`perm-${p.id}`}
                                                        className="text-sm font-medium leading-none cursor-pointer"
                                                    >
                                                        {p.resource}:{p.action}
                                                    </label>
                                                    <p className="text-xs text-muted-foreground">
                                                        {p.description}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </form>
                    )}
                </ScrollArea>

                <DialogFooter className="p-6 pt-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button type="submit" form="role-form" disabled={isSubmitting || isLoading}>
                        {isSubmitting ? (isEditing ? "Updating..." : "Creating...") : (isEditing ? "Update Role" : "Create Role")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
