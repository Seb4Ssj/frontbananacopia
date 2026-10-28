import { useContext, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

// Guard de rutas. Es solo UX: la autorización real se verifica en cada llamada
// a los servicios (authorize), igual que lo hará el backend (RF-10).
const RequireAuth = ({ roles, children }) => {
  const { user, cargando, refrescar } = useContext(AuthContext);
  const location = useLocation();

  useEffect(() => { refrescar(); }, [location.pathname, refrescar]);

  if (cargando) {
    return (
      <div className="text-center mt-5" role="status">
        <div className="spinner-border" /><span className="visually-hidden">Cargando...</span>
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.rol)) {
    return <Navigate to={user.rol === 'ADMIN' ? '/admin' : '/'} replace />;
  }
  return children;
};

export default RequireAuth;
