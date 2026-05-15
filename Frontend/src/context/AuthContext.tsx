// src/context/AuthContext.tsx
import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { apiService } from "../services/apiService";

export interface AuthCtx {
  user: any | null;
  login: (name: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;   // nuevo: indica que se está restaurando sesión
}

export const AuthContext = createContext<AuthCtx>({
  user: null,
  login: async () => {},
  logout: () => {},
  isLoading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);   // empieza cargando

  // Restaurar sesión al recargar la página
  useEffect(() => {
    setIsLoading(true);
    apiService.getAuthenticatedUser()
      .then((u) => {
        if (u) setUser(u);
      })
      .catch(() => {})      // ignorar errores, token inválido
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (name: string, password: string) => {
    const { user } = await apiService.login(name, password);
    setUser(user);
  };

  const logout = async () => {
    await apiService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}