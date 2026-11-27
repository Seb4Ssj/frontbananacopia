import { createContext, useCallback, useEffect, useState } from 'react';
import { contenidoService } from '../services/contenidoService';

export const ThemeContext = createContext();

const USER_THEME_KEY = 'uatech-theme-user';

export const ThemeProvider = ({ children }) => {
  const [temaBase, setTemaBase] = useState('claro');
  const [preferenciaUsuario, setPreferenciaUsuario] = useState(
    () => localStorage.getItem(USER_THEME_KEY) || ''
  );

  const theme = preferenciaUsuario || temaBase;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const recargarTema = useCallback(async () => {
    try {
      const activo = await contenidoService.obtenerTemaActivo();
      if (activo) setTemaBase(activo);
    } catch {
      // Si el backend no responde, conserva 'claro' o la preferencia local
    }
  }, []);

  useEffect(() => {
    recargarTema();
  }, [recargarTema]);

  // Cambia solo la preferencia local de este usuario/navegador ('' vuelve al tema base del sitio)
  const cambiarTemaUsuario = (nuevoTema) => {
    if (!nuevoTema) {
      localStorage.removeItem(USER_THEME_KEY);
      setPreferenciaUsuario('');
    } else {
      localStorage.setItem(USER_THEME_KEY, nuevoTema);
      setPreferenciaUsuario(nuevoTema);
    }
  };

  // Cambia el tema base global en Neon para todos los usuarios (solo admin)
  const cambiarTemaAdmin = async (nuevoTema) => {
    const guardado = await contenidoService.actualizarTema(nuevoTema);
    setTemaBase(guardado);
    localStorage.removeItem(USER_THEME_KEY);
    setPreferenciaUsuario('');
    return guardado;
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        temaBase,
        preferenciaUsuario,
        cambiarTemaUsuario,
        cambiarTemaAdmin,
        recargarTema,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
