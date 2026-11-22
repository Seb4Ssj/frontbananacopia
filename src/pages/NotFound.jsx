import { Link } from 'react-router-dom';

// RF-01: ruta inexistente -> página no encontrada, sin información interna.
const NotFound = () => (
  <div className="text-center mt-5">
    <h1 className="display-4">404</h1>
    <h2>Página no encontrada</h2>
    <p className="text-muted">La página que buscas no existe.</p>
    <Link to="/" className="btn btn-primary">Volver al inicio</Link>
  </div>
);

export default NotFound;
