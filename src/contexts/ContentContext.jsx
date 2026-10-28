import { createContext, useCallback, useEffect, useState } from 'react';
import { contenidoService } from '../services/contenidoService';

export const ContentContext = createContext();

export const ContentProvider = ({ children }) => {
  const [contenido, setContenido] = useState(null);

  const recargar = useCallback(async () => {
    setContenido(await contenidoService.obtener());
  }, []);

  useEffect(() => { recargar(); }, [recargar]);

  return (
    <ContentContext.Provider value={{ contenido, recargar }}>
      {children}
    </ContentContext.Provider>
  );
};
