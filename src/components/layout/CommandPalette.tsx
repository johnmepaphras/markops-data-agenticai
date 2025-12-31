import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  LayoutDashboard,
  DollarSign,
  Users,
  Calendar,
  MessageSquare,
  FileText,
  Bell,
  Settings,
  Search,
  Plus,
  Sparkles,
  FileBarChart,
} from "lucide-react";

const navigationItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, keywords: ["home", "overview"] },
  { name: "Budget Tracker", href: "/budget", icon: DollarSign, keywords: ["money", "spend", "cost"] },
  { name: "Leads", href: "/leads", icon: Users, keywords: ["contacts", "prospects", "pipeline"] },
  { name: "Social Calendar", href: "/social-calendar", icon: Calendar, keywords: ["posts", "schedule", "content"] },
  { name: "Reports", href: "/reports", icon: FileText, keywords: ["analytics", "export", "pdf"] },
  { name: "Alerts", href: "/alerts", icon: Bell, keywords: ["notifications", "warnings"] },
  { name: "AI Assistant", href: "/ai-assistant", icon: MessageSquare, keywords: ["chat", "help", "question"] },
  { name: "Settings", href: "/settings", icon: Settings, keywords: ["preferences", "account", "profile"] },
];

const quickActions = [
  { name: "Generate Report", icon: FileBarChart, action: "generate-report" },
  { name: "Add Campaign", icon: Plus, action: "add-campaign" },
  { name: "Ask AI", icon: Sparkles, action: "ask-ai" },
];

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, onOpenChange]);

  const handleSelect = (href: string) => {
    navigate(href);
    onOpenChange(false);
  };

  const handleAction = (action: string) => {
    switch (action) {
      case "generate-report":
        navigate("/reports");
        break;
      case "add-campaign":
        navigate("/dashboard");
        break;
      case "ask-ai":
        navigate("/ai-assistant");
        break;
    }
    onOpenChange(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Quick Actions">
          {quickActions.map((action) => (
            <CommandItem
              key={action.action}
              onSelect={() => handleAction(action.action)}
              className="flex items-center gap-3 cursor-pointer"
            >
              <action.icon className="w-4 h-4 text-muted-foreground" />
              <span>{action.name}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Navigation">
          {navigationItems.map((item) => (
            <CommandItem
              key={item.href}
              onSelect={() => handleSelect(item.href)}
              className="flex items-center gap-3 cursor-pointer"
            >
              <item.icon className="w-4 h-4 text-muted-foreground" />
              <span>{item.name}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
