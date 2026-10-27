import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../contexts/CartContext';

const Carrito = () => {
  const { carrito, actualizarCantidad, eliminarDelCarrito, totalCarrito } = useContext(CartContext);

  // Si el carrito está vacío, mostramos un mensaje (RF-24 exige mostrar carrito vacío)
  if (carrito.length === 0) {
    return (
      <div className="text-center mt-5">
        <h2>Tu carrito está vacío</h2>
        <p className="text-muted">Aún no has agregado ningún producto a tu carrito de compras.</p>
        <Link to="/catalogo" className="btn btn-primary mt-3">Volver al Catálogo</Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4">Carrito de Compras</h2>
      
      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-light">
            <tr>
              <th>Producto</th>
              <th>Precio Unitario</th>
              <th style={{ width: '150px' }}>Cantidad</th>
              <th>Subtotal</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {carrito.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className="d-flex align-items-center">
                    <img 
                      src={item.imagen} 
                      alt={item.nombre} 
                      style={{ width: '50px', height: '50px', objectFit: 'cover' }} 
                      className="me-3 rounded"
                    />
                    <span className="fw-bold">{item.nombre}</span>
                  </div>
                </td>
                <td>{item.moneda} ${item.precio.toLocaleString('es-CL')}</td>
                <td>
                  {/* Controles para cambiar la cantidad (RF-23) */}
                  <div className="input-group input-group-sm">
                    <button 
                      className="btn btn-outline-secondary" 
                      onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}
                      disabled={item.cantidad <= 1}
                    >-</button>
                    <span className="input-group-text bg-white">{item.cantidad}</span>
                    <button 
                      className="btn btn-outline-secondary" 
                      onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                    >+</button>
                  </div>
                </td>
                {/* Subtotal de la línea */}
                <td className="fw-bold text-primary">
                  {item.moneda} ${(item.precio * item.cantidad).toLocaleString('es-CL')}
                </td>
                <td>
                  {/* Botón para eliminar (RF-24) */}
                  <button 
                    className="btn btn-danger btn-sm"
                    onClick={() => eliminarDelCarrito(item.id)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Resumen del Total (RF-25) */}
      <div className="row justify-content-end mt-4">
        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Total:</h4>
              <h3 className="mb-0 text-success">CLP ${totalCarrito.toLocaleString('es-CL')}</h3>
            </div>
            <div className="card-footer bg-white border-0 d-grid">
              <Link to="/checkout" className="btn btn-success btn-lg">
                Proceder al Pago
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Carrito;