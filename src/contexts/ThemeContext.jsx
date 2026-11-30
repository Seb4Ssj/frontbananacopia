import { createContext, useCallback, useEffect, useState } from 'react';
import { contenidoService } from '../services/contenidoService';

export const ThemeContext = createContext();

export const TEMA_DEFAULT = 'uatech-clasico';

export const TEMAS_DISPONIBLES = [
  { id: 'uatech-clasico', nombre: 'UAtech Clásico' },
  { id: 'circuito-nocturno', nombre: 'Circuito Nocturno' },
  { id: 'carbono-carmesi', nombre: 'Carbono & Carmesí' },
  { id: 'acero-cian', nombre: 'Acero & Cian' },
];

const TEMAS_VALIDOS = new Set(TEMAS_DISPONIBLES.map((t) => t.id));
const USER_THEME_KEY = 'uatech-theme-user';

const leerPreferenciaValida = () => {
  const guardado = localStorage.getItem(USER_THEME_KEY) || '';
  if (!guardado) return '';
  if (TEMAS_VALIDOS.has(guardado)) return guardado;
  // Limpia temas antiguos (claro/oscuro/azul/verde) y vuelve al tema por defecto
  localStorage.removeItem(USER_THEME_KEY);
  return '';
};

const normalizarTema = (valor) => (TEMAS_VALIDOS.has(valor) ? valor : TEMA_DEFAULT);

export const ThemeProvider = ({ children }) => {
  const [temaBase, setTemaBase] = useState(TEMA_DEFAULT);
  const [preferenciaUsuario, setPreferenciaUsuario] = useState(leerPreferenciaValida);

  const theme = preferenciaUsuario || temaBase;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', normalizarTema(theme));
  }, [theme]);

  const recargarTema = useCallback(async () => {
    try {
      const activo = await contenidoService.obtenerTemaActivo();
      setTemaBase(normalizarTema(activo));
    } catch {
      // Si el backend no responde, conserva 'uatech-clasico' o la preferencia local válida
    }
  }, []);

  useEffect(() => {
    let activo = true;
    contenidoService.obtenerTemaActivo()
      .then((tema) => { if (activo) setTemaBase(normalizarTema(tema)); })
      .catch(() => {});
    return () => { activo = false; };
  }, []);

  // Cambia solo la preferencia local de este usuario/navegador ('' vuelve al tema base del sitio)
  const cambiarTemaUsuario = (nuevoTema) => {
    if (!nuevoTema || !TEMAS_VALIDOS.has(nuevoTema)) {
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
    const valido = normalizarTema(guardado);
    setTemaBase(valido);
    localStorage.removeItem(USER_THEME_KEY);
    setPreferenciaUsuario('');
    return valido;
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
