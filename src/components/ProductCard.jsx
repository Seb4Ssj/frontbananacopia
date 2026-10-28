import { Link } from 'react-router-dom';
import { useContext, useState } from 'react';
import { CartContext } from '../contexts/CartContext';

const ProductCard = ({ producto }) => {
  const { agregarAlCarrito, puedeComprar } = useContext(CartContext);
  const [aviso, setAviso] = useState('');
  const sinStock = producto.disponible <= 0; // stock cero = agotado (RB-04)

  const agregar = () => {
    const r = agregarAlCarrito(producto);
    setAviso(r.ok ? 'Agregado ✓' : r.mensaje);
    setTimeout(() => setAviso(''), 2000);
  };

  return (
    <div className="col">
      <div className="card h-100 shadow-sm">
        <img
          src={producto.imagen}
          className="card-img-top p-3"
          alt={producto.nombre}
          style={{ height: '200px', objectFit: 'contain' }}
        />

        <div className="card-body d-flex flex-column">
          <h5 className="card-title">{producto.nombre}</h5>

          <h6 className="text-primary mb-3">
            {producto.moneda} ${producto.precio.toLocaleString('es-CL')}
          </h6>

          <p className="card-text text-muted small mb-2">
            {sinStock ? (
              <span className="text-danger fw-bold">Agotado</span>
            ) : (
              <span>Disponible: {producto.disponible} unidades</span>
            )}
          </p>
          <p className="small mb-2" role="status" style={{ minHeight: '1.2em' }}>{aviso}</p>

          <div className="mt-auto d-flex justify-content-between">
            <Link to={`/producto/${producto.id}`} className="btn btn-outline-secondary btn-sm">
              Ver Detalle
            </Link>
            <button
              className="btn btn-primary btn-sm"
              disabled={sinStock || !puedeComprar}
              title={!puedeComprar ? 'Las cuentas administradoras no compran' : undefined}
              onClick={agregar}
            >
              Agregar al Carrito
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
