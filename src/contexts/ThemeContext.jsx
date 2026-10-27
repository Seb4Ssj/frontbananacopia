import { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  // Carga el tema guardado o usa 'claro' por defecto
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('uatech-theme') || 'claro';
  });

  // Cada vez que el tema cambia, actualiza el HTML y el localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('uatech-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};