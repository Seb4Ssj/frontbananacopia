import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { CartContext } from '../contexts/CartContext';

const ProductCard = ({ producto }) => {
  const { agregarAlCarrito } = useContext(CartContext);
  const sinStock = producto.stock_fisico === 0;

  return (
    <div className="col">
      <div className="card h-100 shadow-sm">
        {/* Imagen del producto */}
        <img 
          src={producto.imagen} 
          className="card-img-top p-3" 
          alt={producto.nombre} 
          style={{ height: '200px', objectFit: 'contain' }}
        />
        
        <div className="card-body d-flex flex-column">
          <h5 className="card-title">{producto.nombre}</h5>
          
          {/* Precio y Moneda */}
          <h6 className="text-primary mb-3">
            {producto.moneda} ${producto.precio.toLocaleString('es-CL')}
          </h6>
          
          {/* Disponibilidad */}
          <p className="card-text text-muted small mb-4">
            {sinStock ? (
              <span className="text-danger fw-bold">Agotado</span>
            ) : (
              <span>Disponible: {producto.stock_fisico} unidades</span>
            )}
          </p>
          
          {/* Botones de acción */}
          <div className="mt-auto d-flex justify-content-between">
            <Link to={`/producto/${producto.id}`} className="btn btn-outline-secondary btn-sm">
              Ver Detalle
            </Link>
            <button 
              className="btn btn-primary btn-sm" 
              disabled={sinStock}
              onClick={() => agregarAlCarrito(producto)}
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