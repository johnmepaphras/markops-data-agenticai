import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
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
} from "lucide-react";

interface SettingsNavProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const navItems = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'integrations', label: 'Integrations', icon: Plug },
  { id: 'team', label: 'Team & Access', icon: Users },
  { id: 'workspace', label: 'Workspace', icon: Building2 },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'advanced', label: 'Advanced', icon: Settings },
];

export function SettingsNav({ activeSection, onSectionChange }: SettingsNavProps) {
  return (
    <ScrollArea className="h-full">
      <nav className="space-y-1 p-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          
          return (
            <Button
              key={item.id}
              variant="ghost"
              className={cn(
                "w-full justify-start gap-3 h-10",
                isActive && "bg-primary/10 text-primary hover:bg-primary/15"
              )}
              onClick={() => onSectionChange(item.id)}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
              {item.id === 'billing' && (
                <span className="ml-auto text-xs text-muted-foreground">Coming soon</span>
              )}
            </Button>
          );
        })}
      </nav>
    </ScrollArea>
  );
}
