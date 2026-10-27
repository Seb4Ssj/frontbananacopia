import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';
import { CartContext } from '../contexts/CartContext';

const Navbar = () => {
  // Traemos el tema actual y la función para cambiarlo
  const { theme, setTheme } = useContext(ThemeContext);
  const { carrito } = useContext(CartContext); 

  return (
    <nav className="navbar navbar-expand-lg navbar-dark">
      <div className="container">
        <Link className="navbar-brand" to="/">UAtech</Link>
        
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><Link className="nav-link" to="/">Inicio</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/catalogo">Catálogo</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/quienes-somos">Quiénes Somos</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/contacto">Contacto</Link></li>
          </ul>
          
          <ul className="navbar-nav align-items-center">
            {/* Selector de Temas */}
            <li className="nav-item me-3">
              <select 
                className="form-select form-select-sm" 
                value={theme} 
                onChange={(e) => setTheme(e.target.value)}
              >
                <option value="claro">Tema Claro</option>
                <option value="oscuro">Tema Oscuro</option>
                <option value="azul">Tema Azul</option>
                <option value="verde">Tema Verde</option>
              </select>
            </li>
            
            <li className="nav-item">
                <Link className="nav-link fw-bold" to="/carrito">
                    🛒 Carrito ({carrito.length})
                </Link>
            </li>
            <li className="nav-item"><Link className="nav-link" to="/auth">Iniciar Sesión</Link></li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;