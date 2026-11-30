import { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { getAccessToken } from '../services/gestionApi';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [cargando, setCargando] = useState(true);

  const refrescar = useCallback(async () => {
    if (!getAccessToken()) { setUser(null); return; }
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
    window.dispatchEvent(new Event('bananascript:login'));
    return u;
  };

  const registrar = async (datos) => {
    const res = await authService.registrar(datos);
    if (!res?.pendiente) setUser(res);
    return res;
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
