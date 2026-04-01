import { createContext, useContext, useState, useEffect } from "react";
import { AuthService } from "../services/auth.service";
import { UserService, MeResponse } from "@/services/user.service";
import { tokenStorage } from "@/services/token";

/* ================= TYPES ================= */

export type UserRole = "admin" | "manager" | "client";

export interface User {
  id: string;
  name: string;
  email?: string;
  role: UserRole;
  company?: string;
  avatar?: string;
  is_superuser?: boolean;
  is_client_admin?: boolean;
  roles?: { name: string }[];
}

/* ================= ROUTE ACCESS ================= */

export const ROUTE_ACCESS: Record<string, UserRole[]> = {
  "/dashboard": ["admin", "manager", "client"],
  "/campaigns": ["admin", "manager"],
  "/budget": ["admin", "manager"],
  "/leads": ["admin"],
  "/social-calendar": ["admin"],
  "/reports": ["admin", "manager", "client"],
  "/alerts": ["admin"],
  "/connectors": ["admin"],
  "/ai-assistant": ["admin", "manager"],
  "/settings": ["admin", "manager", "client"],
};

/* ================= NAVIGATION ================= */

export const getNavigationForRole = (role: UserRole) => {
  const base = [{ name: "Dashboard", href: "/dashboard" }];

  const adminRoutes = [
    { name: "Campaigns", href: "/campaigns" },
    { name: "Reports", href: "/reports" },
    { name: "Alerts", href: "/alerts" },
    { name: "Budget Tracker", href: "/budget" },
    // { name: "Leads", href: "/leads" },
    // { name: "Social Calendar", href: "/social-calendar" },

    // { name: "Connectors", href: "/connectors" },
    { name: "Markops AI", href: "/ai-assistant", highlight: true },
  ];

  const managerRoutes = [
    { name: "Campaigns", href: "/campaigns" },
    { name: "Reports", href: "/reports" },
    // { name: "Budget Tracker", href: "/budget" },
  ];

  const clientRoutes = [{ name: "Reports", href: "/reports" }];

  if (role === "admin") return [...base, ...adminRoutes];
  if (role === "manager") return [...base, ...managerRoutes];
  return [...base, ...clientRoutes];
};

/* ================= CONTEXT ================= */

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<any>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}


const AuthContext = createContext<AuthContextType | null>(null);

/* ================= PROVIDER ================= */

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);


  const mapMeToUser = (me: MeResponse): User => {
    const isClientAdmin = me.roles?.some(r => r.name === "clientadmin") || false;
    return {
      id: me.id,
      name: me.full_name,
      email: me.email,
      role: me.is_superuser ? "admin" : "manager",
      company: me.client?.name,
      is_superuser: me.is_superuser,
      is_client_admin: isClientAdmin,
      roles: me.roles,
    };
  };

  const refreshUser = async () => {
    try {
      const me = await UserService.getMe();
      const mappedUser = mapMeToUser(me);
      setUser(mappedUser);
      // Persist role for immediate sidebar rendering on refresh
      localStorage.setItem("user_role", mappedUser.role);
    } catch (err: any) {
      if (err?.response?.status === 401) {
        logout();
      }
    } finally {
      setIsLoading(false);
    }
  };



  useEffect(() => {
    const token = tokenStorage.getAccessToken();
    if (token) {
      setIsAuthenticated(true);
      refreshUser().catch(() => {
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, []);



  const login = async (email: string, password: string) => {
    try {
      await AuthService.login({ email, password });
      setIsAuthenticated(true);
      refreshUser().catch(() => { });

      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: err.response?.data?.message || "Login failed",
      };
    }
  };


  const logout = () => {
    UserService.logout();
    setUser(null);
    setIsAuthenticated(false);
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, user, isLoading, login, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/* ================= HOOK ================= */

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};