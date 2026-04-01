import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { toast } from "sonner";

import { SettingsNav } from "@/components/settings/SettingsNav";
import { ProfileSettings } from "@/components/settings/ProfileSettings";
import { AppearanceSettings } from "@/components/settings/AppearanceSettings";
import { NotificationSettings } from "@/components/settings/NotificationSettings";
import { IntegrationsSettings } from "@/components/settings/IntegrationsSettings";
import { TeamSettings } from "@/components/settings/TeamSettings";
import { WorkspaceSettings } from "@/components/settings/WorkspaceSettings";
import { SecuritySettings } from "@/components/settings/SecuritySettings";
import { BillingSettings } from "@/components/settings/BillingSettings";
import { AdvancedSettings } from "@/components/settings/AdvancedSettings";
import { AccessProfileSettings } from "@/components/settings/AccessProfileSettings";
import { RoleSettings } from "@/components/settings/RoleSettings";
import { PermissionSettings } from "@/components/settings/PermissionSettings";
import { ClientAccessSettings } from "@/components/settings/ClientAccessSettings";
import { useAuth } from "@/lib/auth-context";

import {
  mockUserProfile,
  mockAppPreferences,
  mockNotificationPreferences,
  mockIntegrations,
  mockTeamMembers,
  mockSessions,
  mockLoginHistory,
  UserProfile,
  AppPreferences,
  NotificationPreferences,
  Integration,
  TeamMember,
} from "@/lib/settings-data";

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("profile");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // State for all settings
  const [profile, setProfile] = useState<UserProfile>(mockUserProfile);
  const [preferences, setPreferences] = useState<AppPreferences>(mockAppPreferences);
  const [notifications, setNotifications] = useState<NotificationPreferences>(mockNotificationPreferences);
  const [integrations, setIntegrations] = useState<Integration[]>(mockIntegrations);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(mockTeamMembers);
  const [workspace, setWorkspace] = useState({
    name: "Acme Marketing",
    type: "in-house",
    primaryColor: "#2D9CDB",
    website: "https://acme.com",
  });

  const handleSectionChange = (section: string) => {
    setActiveSection(section);
    setMobileNavOpen(false);
  };

  // Integration handlers
  const handleConnect = (id: string) => {
    setIntegrations((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: "connected" as const, lastSync: "Just now" } : i))
    );
    toast.success("Integration connected");
  };

  const handleDisconnect = (id: string) => {
    setIntegrations((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: "disconnected" as const, account: undefined, lastSync: undefined } : i))
    );
    toast.success("Integration disconnected");
  };

  const handleReconnect = (id: string) => {
    toast.success("Reconnecting...");
    setTimeout(() => {
      setIntegrations((prev) =>
        prev.map((i) => (i.id === id ? { ...i, lastSync: "Just now" } : i))
      );
      toast.success("Integration reconnected");
    }, 1500);
  };

  // Team handlers
  const handleInvite = (email: string, role: string) => {
    const newMember: TeamMember = {
      id: `user-${Date.now()}`,
      name: email.split("@")[0],
      email,
      role: role as TeamMember["role"],
      lastActive: "Pending invite",
      campaigns: [],
    };
    setTeamMembers((prev) => [...prev, newMember]);
  };

  const handleRemoveMember = (id: string) => {
    setTeamMembers((prev) => prev.filter((m) => m.id !== id));
    toast.success("Team member removed");
  };

  const handleChangeRole = (id: string, role: string) => {
    setTeamMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, role: role as TeamMember["role"] } : m))
    );
    toast.success("Role updated");
  };

  // Security handlers
  const handleRevokeSession = (id: string) => {
    toast.success("Session revoked");
  };

  const handleChangePassword = () => {
    toast.success("Password changed");
  };

  const renderContent = () => {
    switch (activeSection) {
      case "profile":
        return <ProfileSettings />;
      case "appearance":
        return <AppearanceSettings preferences={preferences} onSave={setPreferences} />;
      case "notifications":
        return <NotificationSettings preferences={notifications} onSave={setNotifications} />;
      case "integrations":
        return (
          <IntegrationsSettings
            integrations={integrations}
            onConnect={handleConnect}
            onDisconnect={handleDisconnect}
            onReconnect={handleReconnect}
          />
        );
      case "team":
        return (
          <TeamSettings
            members={teamMembers}
            onInvite={handleInvite}
            onRemove={handleRemoveMember}
            onChangeRole={handleChangeRole}
          />
        );
      case "access-profiles":
        return <AccessProfileSettings />;
      case "roles":
        return <RoleSettings />;
      case "permissions":
        return <PermissionSettings />;
      case "client-access":
        return <ClientAccessSettings />;
      case "workspace":
        return <WorkspaceSettings />;
      case "security":
        return (
          <SecuritySettings
            sessions={mockSessions}
            loginHistory={mockLoginHistory}
            onRevokeSession={handleRevokeSession}
            onChangePassword={handleChangePassword}
          />
        );
      case "billing":
        return <BillingSettings />;
      case "advanced":
        return <AdvancedSettings />;
      default:
        return <ProfileSettings />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Manage your account and preferences</p>
        </div>

        {/* Mobile Nav Toggle */}
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="lg:hidden">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <div className="p-4 border-b">
              <h2 className="font-semibold">Settings</h2>
            </div>
            <SettingsNav activeSection={activeSection} onSectionChange={handleSectionChange} />
          </SheetContent>
        </Sheet>
      </div>

      {/* Settings Layout */}
      <div className="flex gap-6">
        {/* Desktop Sidebar */}
        <Card className="hidden lg:block w-64 shrink-0 h-fit">
          <SettingsNav activeSection={activeSection} onSectionChange={handleSectionChange} />
        </Card>

        {/* Main Content */}
        <div className="flex-1 min-w-0">{renderContent()}</div>
      </div>
    </div>
  );
}
