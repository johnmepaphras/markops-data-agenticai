import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type UserRole = "admin" | "manager" | "client";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  company: string;
  avatar: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  hasAccess: (allowedRoles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users with different roles
const MOCK_USERS: Record<string, { password: string; user: AuthUser }> = {
  "admin@markops.ai": {
    password: "Rr5424@tysw12345",
    user: {
      id: "user_001",
      email: "admin@markops.ai",
      name: "Sarah Chen",
      role: "admin",
      company: "TechCorp Inc.",
      avatar: "SC",
    },
  },
  "manager@markops.ai": {
    password: "Manager123!",
    user: {
      id: "user_002",
      email: "manager@markops.ai",
      name: "John Smith",
      role: "manager",
      company: "TechCorp Inc.",
      avatar: "JS",
    },
  },
  "client@markops.ai": {
    password: "Client123!",
    user: {
      id: "user_003",
      email: "client@markops.ai",
      name: "Emily Davis",
      role: "client",
      company: "Client Corp",
      avatar: "ED",
    },
  },
};

// Route access configuration
export const ROUTE_ACCESS: Record<string, UserRole[]> = {
  "/dashboard": ["admin", "manager", "client"],
  "/campaigns": ["admin", "manager"],
  "/budget": ["admin", "manager"],
  "/leads": ["admin", "manager"],
  "/social-calendar": ["admin", "manager"],
  "/reports": ["admin", "manager"],
  "/alerts": ["admin", "manager"],
  "/connectors": ["admin", "manager"],
  "/ai-assistant": ["admin", "manager"],
  "/settings": ["admin", "manager", "client"],
};

// Navigation items visible to each role
// Note: For clients, this provides base navigation. Additional access is controlled
// by ClientAccessConfig and applied dynamically.
export const getNavigationForRole = (role: UserRole, clientPageAccess?: {
  campaigns: boolean;
  budgetTracker: boolean;
  reports: boolean;
  leads: boolean;
}) => {
  const allNavItems = [
    { name: "Dashboard", href: "/dashboard", roles: ["admin", "manager", "client"] },
    { name: "Campaigns", href: "/campaigns", roles: ["admin", "manager"], clientConfigKey: "campaigns" as const },
    { name: "Budget Tracker", href: "/budget", roles: ["admin", "manager"], clientConfigKey: "budgetTracker" as const },
    { name: "Leads", href: "/leads", roles: ["admin", "manager"], clientConfigKey: "leads" as const },
    { name: "Social Calendar", href: "/social-calendar", roles: ["admin", "manager"] },
    { name: "Reports", href: "/reports", roles: ["admin", "manager"], clientConfigKey: "reports" as const },
    { name: "Alerts", href: "/alerts", roles: ["admin", "manager"] },
    { name: "Connectors", href: "/connectors", roles: ["admin", "manager"] },
    { name: "Markops AI", href: "/ai-assistant", roles: ["admin", "manager"], highlight: true },
  ];

  return allNavItems.filter((item) => {
    // For clients with custom page access
    if (role === "client" && clientPageAccess && item.clientConfigKey) {
      return clientPageAccess[item.clientConfigKey];
    }
    return item.roles.includes(role);
  });
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const session = localStorage.getItem("markops_session");
    if (session) {
      try {
        const parsed = JSON.parse(session);
        if (parsed.user && new Date(parsed.expiresAt) > new Date()) {
          setUser(parsed.user);
        } else {
          localStorage.removeItem("markops_session");
        }
      } catch {
        localStorage.removeItem("markops_session");
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const mockUser = MOCK_USERS[email.toLowerCase()];
    
    if (!mockUser || mockUser.password !== password) {
      return { success: false, error: "Invalid email or password. Please try again." };
    }

    const sessionData = {
      user: mockUser.user,
      token: "mock_jwt_token_" + Date.now(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };

    localStorage.setItem("markops_session", JSON.stringify(sessionData));
    setUser(mockUser.user);
    
    return { success: true };
  };

  const logout = () => {
    localStorage.removeItem("markops_session");
    setUser(null);
  };

  const hasAccess = (allowedRoles: UserRole[]) => {
    if (!user) return false;
    return allowedRoles.includes(user.role);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, hasAccess }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
