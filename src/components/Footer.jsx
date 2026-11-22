import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ContentContext } from '../contexts/ContentContext';

const Footer = () => {
  const { contenido } = useContext(ContentContext);
  const c = contenido?.contacto;
  return (
    <footer className="bg-dark text-light py-3 mt-auto">
      <div className="container">
        <div className="row gy-3">
          
          {/* Columna 1: Marca y Descripción */}
          <div className="col-lg-4 col-md-6">
            <h6 className="text-white fw-bold mb-2">UAtech</h6>
            <p className="text-white-50 pe-md-4 small mb-0">
              Tu tienda de confianza para componentes tecnológicos. 
              Impulsando la innovación y el desarrollo de hardware.
            </p>
          </div>
          
          {/* Columna 2: Enlaces Rápidos */}
          <div className="col-lg-4 col-md-6">
            <h6 className="text-white fw-bold mb-2">Enlaces Rápidos</h6>
            <ul className="list-unstyled small mb-0">
              <li className="mb-1">
                <Link to="/" className="text-white-50 text-decoration-none">Inicio</Link>
              </li>
              <li className="mb-1">
                <Link to="/catalogo" className="text-white-50 text-decoration-none">Catálogo</Link>
              </li>
              <li className="mb-1">
                <Link to="/quienes-somos" className="text-white-50 text-decoration-none">Quiénes Somos</Link>
              </li>
              <li className="mb-0">
                <Link to="/contacto" className="text-white-50 text-decoration-none">Contacto</Link>
              </li>
            </ul>
          </div>
          
          {/* Columna 3: Información de Contacto */}
          <div className="col-lg-4 col-md-12">
            <h6 className="text-white fw-bold mb-2">Contacto</h6>
            <ul className="list-unstyled text-white-50 small mb-0">
              <li className="mb-1">{c?.direccion}</li>
              <li className="mb-1">{c?.correo}</li>
              <li className="mb-0">{c?.telefono}</li>
            </ul>
          </div>

        </div>
        
        <hr className="border-secondary my-2" />
        
        <div className="text-center text-white-50">
          <small style={{ fontSize: '0.75rem' }}>&copy; {new Date().getFullYear()} UAtech. Todos los derechos reservados.</small>
        </div>
      </div>
    </footer>
  );
};

export default Footer;