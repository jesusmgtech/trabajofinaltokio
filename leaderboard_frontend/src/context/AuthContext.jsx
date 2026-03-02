import { createContext, useContext, useEffect, useState } from "react";
import { getMe, login as apiLogin, logout as apiLogout } from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 👇 cargar sesión existente al arrancar
  useEffect(() => {
    let mounted = true;

    getMe()
      .then(user => {
        if (mounted) setUser(user);
      })
      .catch(() => {
        if (mounted) setUser(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  // ✅ LOGIN CORRECTO
  const login = async (data) => {
    await apiLogin(data);   // crea la sesión
    const me = await getMe(); // 👈 obtenemos el usuario REAL
    setUser(me);
  };

  const logout = async () => {
    try {
      await apiLogout();
    } catch {
      // aunque falle, limpiamos estado
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return ctx;
}
