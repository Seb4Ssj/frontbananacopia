import { Link, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import { ThemeContext, TEMAS_DISPONIBLES } from '../contexts/ThemeContext';
import { CartContext } from '../contexts/CartContext';
import { AuthContext } from '../contexts/AuthContext';
import { ContentContext } from '../contexts/ContentContext';

const Navbar = () => {
  const { preferenciaUsuario, cambiarTemaUsuario } = useContext(ThemeContext);
  const { totalUnidades } = useContext(CartContext);
  const { user, logout } = useContext(AuthContext);
  const { contenido } = useContext(ContentContext);
  const [failedLogoUrl, setFailedLogoUrl] = useState('');
  const navigate = useNavigate();
  const esAdmin = user?.rol === 'ADMIN';
  const logoUrl = contenido?.inicio?.logo_url?.trim() || '';
  const mostrarLogo = Boolean(logoUrl) && failedLogoUrl !== logoUrl;

  const salir = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark">
      <div className="container">
        <button
          type="button"
          className="navbar-brand"
          onClick={() => navigate('/')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: 0,
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
          }}
        >
          {mostrarLogo ? (
            <div
              style={{
                height: '46px',
                width: '110px',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src={logoUrl}
                alt="UAtech"
                style={{
                  height: '96px',
                  width: 'auto',
                  maxWidth: 'none',
                  objectFit: 'contain',
                  mixBlendMode: 'lighten',
                  transform: 'translateY(3px)',
                }}
                onError={() => setFailedLogoUrl(logoUrl)}
              />
            </div>
          ) : (
            'UAtech'
          )}
        </button>

        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-label="Mostrar menú">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><Link className="nav-link" to="/">Inicio</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/catalogo">Catálogo</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/quienes-somos">Quiénes Somos</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/contacto">Contacto</Link></li>
          </ul>

          <ul className="navbar-nav align-items-lg-center">
            <li className="nav-item me-lg-3 my-2 my-lg-0">
              <select
                className="form-select form-select-sm navbar-theme-select"
                aria-label="Tema visual personal"
                value={preferenciaUsuario}
                onChange={(e) => cambiarTemaUsuario(e.target.value)}
              >
                <option value="">Tema del sitio</option>
                {TEMAS_DISPONIBLES.map((t) => (
                  <option key={t.id} value={t.id}>{t.nombre}</option>
                ))}
              </select>
            </li>

            {/* Los administradores no compran: no se muestra el carrito */}
            {!esAdmin && (
              <li className="nav-item">
                <Link className="nav-link fw-bold" to="/carrito">🛒 Carrito ({totalUnidades})</Link>
              </li>
            )}

            {esAdmin && (
              <li className="nav-item"><Link className="nav-link fw-bold" to="/admin">Administración</Link></li>
            )}

            {user ? (
              <>
                <li className="nav-item"><span className="nav-link disabled">Hola, {user.nombre}</span></li>
                <li className="nav-item">
                  <button className="btn btn-link nav-link" onClick={salir}>Cerrar Sesión</button>
                </li>
              </>
            ) : (
              <li className="nav-item"><Link className="nav-link" to="/auth">Iniciar Sesión</Link></li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
