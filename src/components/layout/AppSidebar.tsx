import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  DollarSign,
  Users,
  Calendar,
  FileText,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Activity,
  LogOut,
  Building2,
  ChevronsUpDown,
  Plug,
  Shield,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { mockMetrics } from "@/lib/mock-data";
import { useAuth, getNavigationForRole, UserRole } from "@/lib/auth-context";
import { useClientAccess } from "@/lib/client-access-config";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Dashboard: LayoutDashboard,
  Campaigns: Activity,
  "Budget Tracker": DollarSign,
  Leads: Users,
  "Social Calendar": Calendar,
  Reports: FileText,
  Alerts: Bell,
  Connectors: Plug,
  "Markops AI": Sparkles,
};

const workspaces = [
  { id: "1", name: "TechCorp Inc.", role: "Admin" },
  { id: "2", name: "Agency Client A", role: "Editor" },
  { id: "3", name: "Agency Client B", role: "Viewer" },
];

interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const getRoleBadgeColor = (role: UserRole) => {
  switch (role) {
    case "admin":
      return "bg-primary/20 text-primary border-primary/30";
    case "manager":
      return "bg-accent/20 text-accent border-accent/30";
    case "client":
      return "bg-accent/20 text-accent border-accent/30";
    default:
      return "bg-muted text-muted-foreground";
  }
};

export function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Get navigation items based on user role - use cached role or default to 'admin' for initial static render
  const cachedRole = localStorage.getItem("user_role") as UserRole | null;
  const navigation = getNavigationForRole(user?.role || cachedRole || "admin");

  const bottomNav = [
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <aside
      className={cn(
        "flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out shrink-0",
        collapsed ? "w-[72px]" : "w-64"
      )}
    >
      {/* Logo & Toggle */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border">
        {!collapsed ? (
          <>
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/20">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <span className="text-lg font-bold text-sidebar-foreground">
                  Markops<span className="text-sidebar-primary">AI</span>
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggle}
              className="w-8 h-8 text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 w-full">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/20">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggle}
              className="w-8 h-8 text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Role Badge */}
      {!collapsed && user && (
        <div className="px-4 py-2 border-b border-sidebar-border">
          <div className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium",
            getRoleBadgeColor(user.role)
          )}>
            <Shield className="w-3 h-3" />
            <span className="capitalize">{user.role} Access</span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          const isHighlighted = 'highlight' in item && item.highlight;
          const Icon = iconMap[item.name] || LayoutDashboard;
          const badge = item.name === "Leads" ? "12" : item.name === "Alerts" ? mockMetrics.alertsUnread.toString() : undefined;

          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={cn(
                "relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-sidebar-accent text-sidebar-primary"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                isHighlighted && !isActive && "bg-gradient-to-r from-primary/20 to-accent/20 border border-primary/30 hover:from-primary/30 hover:to-accent/30"
              )}
            >
              <Icon className={cn(
                "w-5 h-5 shrink-0",
                isActive && "text-sidebar-primary",
                isHighlighted && "text-primary"
              )} />
              {!collapsed && (
                <>
                  <span className={cn("flex-1", isHighlighted && "bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent font-semibold")}>
                    {item.name}
                  </span>
                  {badge && (
                    <Badge
                      variant={item.name === "Alerts" ? "critical" : "secondary"}
                      className="h-5 min-w-5 flex items-center justify-center text-[10px]"
                    >
                      {badge}
                    </Badge>
                  )}
                </>
              )}
              {collapsed && badge && (
                <Badge
                  variant={item.name === "Alerts" ? "critical" : "secondary"}
                  className="absolute -top-1 -right-1 h-4 min-w-4 flex items-center justify-center text-[9px] p-0"
                >
                  {badge}
                </Badge>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="px-3 py-4 border-t border-sidebar-border space-y-2">
        {/* Settings */}
        {bottomNav.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-sidebar-accent text-sidebar-primary"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span>{item.name}</span>}
            </NavLink>
          );
        })}

        {/* Workspace Selector */}
        {!collapsed && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sidebar-foreground hover:bg-sidebar-accent"
              >
                <Building2 className="w-5 h-5 shrink-0" />
                <div className="flex-1 text-left min-w-0">
                  <p className="text-sm font-medium truncate">{user?.company || "Workspace"}</p>
                  <p className="text-xs text-sidebar-muted">Workspace</p>
                </div>
                <ChevronsUpDown className="w-4 h-4 text-sidebar-muted shrink-0" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="w-56 bg-popover border-border shadow-lg"
              side="top"
            >
              <DropdownMenuLabel>Switch Workspace</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {workspaces.map((ws) => (
                <DropdownMenuItem key={ws.id} className="cursor-pointer">
                  <div className="flex-1">
                    <p className="font-medium">{ws.name}</p>
                    <p className="text-xs text-muted-foreground">{ws.role}</p>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* User Profile */}
        <div
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg bg-sidebar-accent/50",
            collapsed && "justify-center"
          )}
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground text-xs font-bold shrink-0">
            {user?.avatar || user?.name?.split(" ").map(n => n[0]).join("") || "U"}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-sidebar-muted truncate capitalize">
                {user?.role || "Guest"}
              </p>
            </div>
          )}
          {!collapsed && (
            <Button
              variant="ghost"
              size="icon"
              className="text-sidebar-muted hover:text-sidebar-foreground shrink-0 h-8 w-8"
              onClick={handleLogout}
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </aside>
  );
}
