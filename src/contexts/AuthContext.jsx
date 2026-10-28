import { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { getToken } from '../services/mockDb';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Revalida la sesión contra el "backend" (rol y estado vigentes).
  const refrescar = useCallback(async () => {
    if (!getToken()) { setUser(null); return; }
    try {
      const u = await authService.me();
      setUser((prev) => (prev && JSON.stringify(prev) === JSON.stringify(u) ? prev : u));
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refrescar().finally(() => setCargando(false));
  }, [refrescar]);

  // Si el usuario es bloqueado o cierra sesión en otra pestaña, se detecta al volver.
  useEffect(() => {
    const handler = () => { refrescar(); };
    window.addEventListener('focus', handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('focus', handler);
      window.removeEventListener('storage', handler);
    };
  }, [refrescar]);

  const login = async (correo, contrasena) => {
    const u = await authService.login(correo, contrasena);
    setUser(u);
    return u;
  };

  const registrar = async (datos) => {
    const u = await authService.registrar(datos);
    setUser(u);
    return u;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, cargando, login, registrar, logout, refrescar }}>
      {children}
    </AuthContext.Provider>
  );
};
