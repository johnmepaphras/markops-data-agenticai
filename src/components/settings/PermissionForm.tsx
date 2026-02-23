import { useState } from "react";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { PermissionService, CreatePermissionPayload } from "@/services/permission.service";

interface PermissionFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}

export function PermissionForm({ open, onOpenChange, onSuccess }: PermissionFormProps) {
    const [resource, setResource] = useState("");
    const [action, setAction] = useState("read");
    const [description, setDescription] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const payload: CreatePermissionPayload = {
                resource,
                action,
                description
            };
            await PermissionService.createPermission(payload);
            toast.success("Permission created successfully");
            onSuccess();
            onOpenChange(false);
            setResource("");
            setDescription("");
        } catch (error) {
            toast.error("Failed to create permission");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Create Permission</DialogTitle>
                    <DialogDescription>
                        Define a new granular permission for the system.
                    </DialogDescription>
                </DialogHeader>
                <form id="permission-form" onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="resource">Resource</Label>
                        <Input
                            id="resource"
                            value={resource}
                            onChange={(e) => setResource(e.target.value)}
                            placeholder="e.g., reports, campaigns"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="action">Action</Label>
                        <Select value={action} onValueChange={setAction}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="read">Read</SelectItem>
                                <SelectItem value="write">Write</SelectItem>
                                <SelectItem value="view">View</SelectItem>
                                <SelectItem value="delete">Delete</SelectItem>
                                <SelectItem value="manage">Manage</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Input
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Briefly describe what this allows"
                            required
                        />
                    </div>
                </form>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button type="submit" form="permission-form" disabled={isSubmitting}>
                        {isSubmitting ? "Creating..." : "Create Permission"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
