import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';
import { CartContext } from '../contexts/CartContext';
import { AuthContext } from '../contexts/AuthContext';

const Navbar = () => {
  const { preferenciaUsuario, cambiarTemaUsuario } = useContext(ThemeContext);
  const { totalUnidades } = useContext(CartContext);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const esAdmin = user?.rol === 'ADMIN';

  const salir = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark">
      <div className="container">
        <Link className="navbar-brand" to="/">UAtech</Link>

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
                className="form-select form-select-sm"
                aria-label="Tema visual personal"
                value={preferenciaUsuario}
                onChange={(e) => cambiarTemaUsuario(e.target.value)}
              >
                <option value="">Tema del sitio</option>
                <option value="claro">Tema Claro</option>
                <option value="oscuro">Tema Oscuro</option>
                <option value="azul">Tema Azul</option>
                <option value="verde">Tema Verde</option>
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
