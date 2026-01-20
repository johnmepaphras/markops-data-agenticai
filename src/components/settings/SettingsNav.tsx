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
  { id: 'profile', label: 'Profile', icon: User, adminOnly: false },
  { id: 'appearance', label: 'Appearance', icon: Palette, adminOnly: false },
  { id: 'notifications', label: 'Notifications', icon: Bell, adminOnly: false },
  { id: 'integrations', label: 'Integrations', icon: Plug, adminOnly: true },
  { id: 'team', label: 'Team & Access', icon: Users, adminOnly: true },
  { id: 'client-access', label: 'Client Access', icon: Eye, adminOnly: true, highlight: true },
  { id: 'workspace', label: 'Workspace', icon: Building2, adminOnly: true },
  { id: 'security', label: 'Security', icon: Shield, adminOnly: false },
  { id: 'billing', label: 'Billing', icon: CreditCard, adminOnly: true },
  { id: 'advanced', label: 'Advanced', icon: Settings, adminOnly: true },
];

export function SettingsNav({ activeSection, onSectionChange }: SettingsNavProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const isManager = user?.role === "manager";
  const canAccessAdminSettings = isAdmin || isManager;

  const filteredItems = navItems.filter((item) => {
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
