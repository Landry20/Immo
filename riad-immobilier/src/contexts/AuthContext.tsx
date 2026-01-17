import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "@/services/AuthService";
import type { User } from "@/services/PersonnelService";
import { toast } from "sonner";

export type UserRole = "admin" | "employee";

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  userRole: UserRole | null;
  user: User | null;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  loginUser: (email: string, password: string, login_type: 'agency' | 'system') => Promise<{ user: User; token: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updatePermissions: (permissions: string[]) => void;
  client: any | null;
  loginClient: (email: string, contact: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [client, setClient] = useState<any | null>(null);
  const navigate = useNavigate();

  const clearAuth = useCallback(() => {
    setIsAuthenticated(false);
    setUserRole(null);
    setUser(null);
    setClient(null);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    localStorage.removeItem("auth_client");
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userRole");
    // Rediriger vers le login approprié
    if (window.location.pathname.startsWith('/client')) {
      navigate("/client/login");
    } else {
      navigate("/login");
    }
  }, [navigate]);

  const refreshUser = useCallback(async () => {
    try {
      const userData = await authApi.getCurrentUser();
      setUser(userData);
      setUserRole(userData.role === 'admin' ? 'admin' : 'employee');
      localStorage.setItem("auth_user", JSON.stringify(userData));
    } catch (error) {
      throw error;
    }
  }, []);

  const updatePermissions = useCallback((permissions: string[]) => {
    if (user) {
      const updatedUser = { ...user, permissions };
      setUser(updatedUser);
      localStorage.setItem("auth_user", JSON.stringify(updatedUser));
    }
  }, [user]);

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    const savedUser = localStorage.getItem("auth_user");
    const savedClient = localStorage.getItem("auth_client");

    if (token) {
      if (savedUser) {
        try {
          const userData = JSON.parse(savedUser);
          setIsAuthenticated(true);
          setUser(userData);
          setUserRole(userData.role === 'admin' ? 'admin' : 'employee');
          refreshUser().catch(() => clearAuth());
        } catch (error) {
          clearAuth();
        }
      } else if (savedClient) {
        try {
          const clientData = JSON.parse(savedClient);
          setIsAuthenticated(true);
          setClient(clientData);
        } catch (error) {
          clearAuth();
        }
      }
    }
    setIsLoading(false);
  }, [refreshUser, clearAuth]);

  const loginUser = async (email: string, password: string, login_type: 'agency' | 'system') => {
    try {
      const response = await authApi.loginUser({ email, password, login_type });
      const userData = response.user;
      const token = response.token;

      if (userData && token) {
        localStorage.setItem("auth_token", token);
        localStorage.setItem("auth_user", JSON.stringify(userData));
        setIsAuthenticated(true);
        setUser(userData);
        setUserRole(userData.role === 'admin' ? 'admin' : 'employee');
        return { user: userData, token };
      } else {
        throw new Error("Aucune donnée utilisateur reçue");
      }
    } catch (error: any) {
      if (error.response?.data?.message === 'LICENSE_EXPIRED_OR_BLOCKED') {
        navigate("/suspended");
        throw new Error("Votre compte est suspendu.");
      }
      throw error;
    }
  };

  const login = async (email: string, password: string, role: UserRole) => {
    await loginUser(email, password, 'agency');
    navigate("/dashboard");
  };

  const loginClient = async (email: string, contact: string) => {
    try {
      const response = await authApi.loginClient({ email, contact });
      const clientData = response.client;
      const token = response.token;

      if (clientData && token) {
        localStorage.setItem("auth_token", token);
        localStorage.setItem("auth_client", JSON.stringify(clientData));
        setIsAuthenticated(true);
        setClient(clientData);
        navigate("/client/dashboard");
      } else {
        throw new Error("Aucune donnée client reçue");
      }
    } catch (error: any) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error("Erreur de déconnexion:", error);
    } finally {
      clearAuth();
    }
  };

  return (
    <AuthContext.Provider value={{
      isAuthenticated,
      isLoading,
      userRole,
      user,
      client,
      login,
      loginUser,
      loginClient,
      logout,
      refreshUser,
      updatePermissions
    }}>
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
