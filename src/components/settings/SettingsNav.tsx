import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Palette,
  Bell,
  Plug,
  Users,
  Building2,
  Shield,
  CreditCard,
  Settings,
  Eye,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

interface SettingsNavProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const navItems = [
  { id: 'profile', label: 'Profile', icon: User, adminOnly: false, superOnly: false },
  { id: 'appearance', label: 'Appearance', icon: Palette, adminOnly: false, superOnly: false },
  { id: 'notifications', label: 'Notifications', icon: Bell, adminOnly: false, superOnly: false },
  { id: 'integrations', label: 'Integrations', icon: Plug, adminOnly: true, superOnly: false },
  { id: 'team', label: 'Team & Access', icon: Users, adminOnly: true, superOnly: true },
  { id: 'access-profiles', label: 'Access Profiles', icon: Shield, adminOnly: true, superOnly: true },
  { id: 'roles', label: 'Roles', icon: Settings, adminOnly: true, superOnly: true },
  { id: 'permissions', label: 'Permissions', icon: Shield, adminOnly: true, superOnly: true },
  { id: 'client-access', label: 'Client Access', icon: Eye, adminOnly: true, superOnly: false, highlight: true },
  { id: 'workspace', label: 'Workspace', icon: Building2, adminOnly: true, superOnly: false },
  { id: 'security', label: 'Security', icon: Shield, adminOnly: false, superOnly: false },
  { id: 'billing', label: 'Billing', icon: CreditCard, adminOnly: true, superOnly: false },
  { id: 'advanced', label: 'Advanced', icon: Settings, adminOnly: true, superOnly: false },
];

export function SettingsNav({ activeSection, onSectionChange }: SettingsNavProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const isManager = user?.role === "manager";
  const canAccessAdminSettings = isAdmin || isManager;
  const isSuperUser = user?.is_superuser;
  const isClientAdmin = user?.is_client_admin;
  const hasFullAccess = isSuperUser || isClientAdmin;

  const filteredItems = navItems.filter((item) => {
    if (item.superOnly && !hasFullAccess) return false;
    if (item.adminOnly && !canAccessAdminSettings) return false;
    return true;
  });

  return (
    <ScrollArea className="h-full">
      <nav className="space-y-1 p-2">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <Button
              key={item.id}
              variant="ghost"
              className={cn(
                "w-full justify-start gap-3 h-10",
                isActive && "bg-primary/10 text-primary hover:bg-primary/15",
                item.highlight && "border border-primary/30"
              )}
              onClick={() => onSectionChange(item.id)}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
              {item.id === 'billing' && (
                <span className="ml-auto text-xs text-muted-foreground">Coming soon</span>
              )}
              {item.id === 'client-access' && (
                <Badge variant="secondary" className="ml-auto text-xs">New</Badge>
              )}
            </Button>
          );
        })}
      </nav>
    </ScrollArea>
  );
}
