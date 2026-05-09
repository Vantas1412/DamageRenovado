// src/context/AuthContext.tsx
// Fuente de verdad del contexto de autenticación.
// App.tsx crea el Provider; los componentes importan desde aquí.

import { createContext, useContext } from "react";

export interface AuthCtx {
  isAuthenticated: boolean;
  login: (u: string, p: string) => boolean;
  logout: () => void;
}

export const AuthContext = createContext<AuthCtx>({
  isAuthenticated: false,
  login: () => false,
  logout: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}
