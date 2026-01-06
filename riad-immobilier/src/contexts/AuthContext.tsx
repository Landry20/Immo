import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { authApi, User } from "@/lib/api";

export type UserRole = "admin" | "employee";

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  userRole: UserRole | null;
  user: User | null;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updatePermissions: (permissions: string[]) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Provider gérant l'état global de l'authentification (session, utilisateur, rôles).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  /**
   * Efface toutes les données de session locales et redirige vers le login.
   */
  const clearAuth = useCallback(() => {
    setIsAuthenticated(false);
    setUserRole(null);
    setUser(null);
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userRole");
    navigate("/login");
  }, [navigate]);

  /**
   * Rafraîchit les informations de l'utilisateur depuis l'API.
   */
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

  /**
   * Effet de chargement initial : vérifie si un token est présent en local.
   */
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    const savedUser = localStorage.getItem("auth_user");

    if (token && savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setIsAuthenticated(true);
        setUser(userData);
        setUserRole(userData.role === 'admin' ? 'admin' : 'employee');
        // Rafraîchissement silencieux
        refreshUser().catch(() => {
          clearAuth();
        });
      } catch (error) {
        console.error("Erreur lors de la lecture de l'utilisateur sauvegardé:", error);
        clearAuth();
      }
    }
    setIsLoading(false);
  }, [refreshUser, clearAuth]);

  /**
   * Fonction de connexion : appelle l'API et met à jour l'état.
   */
  const login = async (email: string, password: string, role: UserRole) => {
    try {
      const response = await authApi.loginUser({ email, password });
      const userData = response.user;

      if (userData) {
        setIsAuthenticated(true);
        setUser(userData);
        setUserRole(userData.role === 'admin' ? 'admin' : 'employee');
        navigate("/dashboard");
      } else {
        throw new Error("Aucune donnée utilisateur reçue");
      }
    } catch (error: any) {
      console.error("Erreur de connexion:", error);
      throw error;
    }
  };

  /**
   * Fonction de déconnexion.
   */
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
    <AuthContext.Provider value={{ isAuthenticated, isLoading, userRole, user, login, logout, refreshUser, updatePermissions }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook personnalisé pour accéder facilement au contexte d'authentification.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    return {
      isAuthenticated: false,
      isLoading: true,
      userRole: null,
      user: null,
      login: async () => { },
      logout: async () => { },
      refreshUser: async () => { },
      updatePermissions: () => { },
    } as AuthContextType;
  }
  return context;
}
