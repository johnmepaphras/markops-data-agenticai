import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Users, Plus, MoreHorizontal, Mail, Trash2, Shield, Check, X } from "lucide-react";
import { toast } from "sonner";
import { AccessProfile, AccessProfileService } from "@/services/access-profile.service";
import { User, UserManagementService } from "@/services/user-management.service";
import { RoleService, Role } from "@/services/role.service";

// Compatibility interface for existing prop structure
// In a full refactor, we would update the parent to pass nothing and fetch here,
// or update parent to pass real users.
interface TeamSettingsProps {
  members: any[]; // User data is now fetched internally, invalidating this prop
  onInvite: (email: string, role: string) => void;
  onRemove: (id: string) => void;
  onChangeRole: (id: string, role: string) => void;
}

// Sub-component to fetch and display profiles for a specific user
function UserProfilesDisplay({ userId }: { userId: string }) {
  const [profiles, setProfiles] = useState<AccessProfile[]>([]);

  useEffect(() => {
    // Only fetch if it looks like a real ID (not our mock "user-..." IDs from invites)
    // In a real app, you'd fetch for everyone.
    // if (userId.startsWith("user-")) return; // Removed restriction for real API

    AccessProfileService.getUserProfiles(userId)
      .then(data => {
        // Handle potential array wrapping or error structure mentioned by user
        if (Array.isArray(data)) {
          setProfiles(data);
        } else if ((data as any).detail) {
          // ignore error detail
          setProfiles([]);
        }
      })
      .catch(err => {
        // silently fail for UI noise
        // console.debug("Failed to fetch profiles for user", userId, err);
      });
  }, [userId]);

  if (profiles.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1">
      {profiles.map(p => (
        <Badge key={p.id} variant="secondary" className="text-[10px] h-5 px-1 bg-blue-100 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300">
          {p.name}
        </Badge>
      ))}
    </div>
  );
}

// Sub-component to fetch and display roles for a specific user
function UserRolesDisplay({ user }: { user: User }) {
  const roles = (user as any).roles || [];

  if (roles.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1">
      {roles.map((r: any) => (
        <Badge key={r.id || r.name} variant="outline" className="text-[10px] h-5 px-1 bg-purple-100 text-purple-700 hover:bg-purple-100 border-purple-200">
          {r.name}
        </Badge>
      ))}
    </div>
  );
}

export function TeamSettings({ members: propMembers, onInvite, onRemove, onChangeRole }: TeamSettingsProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");

  // Profile Assignment State
  const [assignProfileOpen, setAssignProfileOpen] = useState(false);
  const [selectedUserForProfile, setSelectedUserForProfile] = useState<string | null>(null);
  const [selectedProfile, setSelectedProfile] = useState<string>("");
  const [availableProfiles, setAvailableProfiles] = useState<AccessProfile[]>([]);
  const [assignmentLoading, setAssignmentLoading] = useState(false);

  // Role Assignment State
  const [assignRoleOpen, setAssignRoleOpen] = useState(false);
  const [selectedUserForRole, setSelectedUserForRole] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [roleAssignmentLoading, setRoleAssignmentLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const data = await UserManagementService.getAllUsers();
      setUsers(data);
    } catch (error) {
      console.error("Failed to fetch users", error);
      toast.error("Failed to load team members");
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchProfiles = async () => {
    try {
      const data = await AccessProfileService.getProfiles();
      setAvailableProfiles(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load profiles");
    }
  };

  const openAssignProfile = (userId: string) => {
    setSelectedUserForProfile(userId);
    setAssignProfileOpen(true);
    fetchProfiles();
  };

  const handleAssignProfile = async () => {
    if (!selectedUserForProfile || !selectedProfile) return;

    setAssignmentLoading(true);
    try {
      await AccessProfileService.assignProfileToUser(selectedUserForProfile, selectedProfile);
      toast.success("Profile assigned successfully");
      setAssignProfileOpen(false);
      setSelectedProfile("");
      setSelectedUserForProfile(null);
    } catch (error) {
      console.error(error);
      toast.error("Failed to assign profile");
    } finally {
      setAssignmentLoading(false);
    }
  };

  const openAssignRole = (userId: string) => {
    setSelectedUserForRole(userId);
    setAssignRoleOpen(true);
    fetchRoles();
  };

  const fetchRoles = async () => {
    try {
      const data = await RoleService.getRoles();
      setAvailableRoles(data);
    } catch (error) {
      toast.error("Failed to load roles");
    }
  };

  const handleAssignRole = async () => {
    if (!selectedUserForRole || !selectedRole) return;

    setRoleAssignmentLoading(true);
    try {
      // User wants role_ids as an array
      await RoleService.assignRolesToUser(selectedUserForRole, [selectedRole]);
      toast.success("Role assigned successfully");
      setAssignRoleOpen(false);
      setSelectedRole("");
      setSelectedUserForRole(null);
      fetchUsers(); // Refresh to show new roles
    } catch (error) {
      console.error(error);
      toast.error("Failed to assign role");
    } finally {
      setRoleAssignmentLoading(false);
    }
  };

  const getRoleBadge = (user: User) => {
    if (user.is_superuser) return <Badge variant="default">Admin</Badge>;
    const roles = (user as any).roles || [];
    if (roles.some((r: any) => r.name === "clientadmin")) {
      return <Badge variant="secondary" className="bg-orange-100 text-orange-700 border-orange-200">Client Admin</Badge>;
    }
    return <Badge variant="outline">Member</Badge>;
  };

  const getInitials = (name: string) => {
    return (name || "U")
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleInvite = () => {
    if (!inviteEmail) return;
    onInvite(inviteEmail, inviteRole);
    setInviteOpen(false);
    setInviteEmail("");
    setInviteRole("member");
    toast.success(`Invitation sent to ${inviteEmail}`);
  };

  const permissions = [
    { feature: "View all campaigns", admin: true, manager: true, member: false, viewer: false },
    { feature: "Edit campaigns", admin: true, manager: true, member: "own", viewer: false },
    { feature: "Manage budget", admin: true, manager: true, member: false, viewer: false },
    { feature: "Generate reports", admin: true, manager: true, member: true, viewer: true },
    { feature: "Manage leads", admin: true, manager: true, member: true, viewer: false },
    { feature: "Schedule posts", admin: true, manager: true, member: true, viewer: false },
    { feature: "Manage team", admin: true, manager: false, member: false, viewer: false },
    { feature: "Billing & settings", admin: true, manager: false, member: false, viewer: false },
    { feature: "Access Profiles", admin: true, manager: false, member: false, viewer: false },
  ];

  const renderPermission = (value: boolean | string) => {
    if (value === true) return <Check className="w-4 h-4 text-success mx-auto" />;
    if (value === false) return <X className="w-4 h-4 text-muted-foreground mx-auto" />;
    return <span className="text-xs text-muted-foreground">{value}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Team Members */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Team Members
            </CardTitle>
            <CardDescription>Manage who has access to your workspace</CardDescription>
          </div>
          <Button onClick={() => setInviteOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Invite Member
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingUsers ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-4">Loading users...</TableCell>
                </TableRow>
              ) : users.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        {/* <AvatarImage src={member.avatar} /> */}
                        <AvatarFallback className="text-xs">
                          {getInitials(member.full_name || member.email)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{member.full_name || "User"}</p>
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                        {/* Display Assigned Profiles & Roles */}
                        <div className="flex flex-col gap-1 mt-1">
                          <UserProfilesDisplay userId={member.id} />
                          <UserRolesDisplay user={member} />
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{getRoleBadge(member)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {member.is_active ? (
                      <Badge variant="secondary" className="text-[10px] bg-green-100 text-green-700">Active</Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[10px]">Inactive</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openAssignProfile(member.id)}>
                          <Shield className="w-4 h-4 mr-2" />
                          Assign Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openAssignRole(member.id)}>
                          <Users className="w-4 h-4 mr-2" />
                          Assign Role
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Role Permissions */}
      <Card>
        <CardHeader>
          <CardTitle>Role Permissions</CardTitle>
          <CardDescription>What each role can do in the workspace</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Feature</TableHead>
                <TableHead className="text-center">Admin</TableHead>
                <TableHead className="text-center">Manager</TableHead>
                <TableHead className="text-center">Member</TableHead>
                <TableHead className="text-center">Viewer</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {permissions.map((perm) => (
                <TableRow key={perm.feature}>
                  <TableCell className="font-medium">{perm.feature}</TableCell>
                  <TableCell className="text-center">{renderPermission(perm.admin)}</TableCell>
                  <TableCell className="text-center">{renderPermission(perm.manager)}</TableCell>
                  <TableCell className="text-center">{renderPermission(perm.member)}</TableCell>
                  <TableCell className="text-center">{renderPermission(perm.viewer)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Invite Modal */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
            <DialogDescription>
              Send an invitation to join your workspace
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="colleague@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">
                    <div>
                      <p className="font-medium">Admin</p>
                      <p className="text-xs text-muted-foreground">Full access to everything</p>
                    </div>
                  </SelectItem>
                  <SelectItem value="manager">
                    <div>
                      <p className="font-medium">Manager</p>
                      <p className="text-xs text-muted-foreground">View all, edit assigned</p>
                    </div>
                  </SelectItem>
                  <SelectItem value="member">
                    <div>
                      <p className="font-medium">Member</p>
                      <p className="text-xs text-muted-foreground">View and edit assigned only</p>
                    </div>
                  </SelectItem>
                  <SelectItem value="viewer">
                    <div>
                      <p className="font-medium">Viewer</p>
                      <p className="text-xs text-muted-foreground">Read-only access</p>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleInvite} disabled={!inviteEmail}>
              <Mail className="w-4 h-4 mr-2" />
              Send Invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      {/* Assign Profile Dialog */}
      <Dialog open={assignProfileOpen} onOpenChange={setAssignProfileOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Access Profile</DialogTitle>
            <DialogDescription>
              Select an access profile to assign to this user.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Select Profile</Label>
              <Select value={selectedProfile} onValueChange={setSelectedProfile}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a profile" />
                </SelectTrigger>
                <SelectContent>
                  {availableProfiles.map((profile) => (
                    <SelectItem key={profile.id} value={profile.id}>
                      {profile.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignProfileOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignProfile} disabled={!selectedProfile || assignmentLoading}>
              {assignmentLoading ? "Assigning..." : "Assign Profile"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Assign Role Dialog */}
      <Dialog open={assignRoleOpen} onOpenChange={setAssignRoleOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Role</DialogTitle>
            <DialogDescription>
              Select a role to assign to this user.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Select Role</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {availableRoles.map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignRoleOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignRole} disabled={!selectedRole || roleAssignmentLoading}>
              {roleAssignmentLoading ? "Assigning..." : "Assign Role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
