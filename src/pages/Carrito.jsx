import { useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../contexts/CartContext';
import { AuthContext } from '../contexts/AuthContext';

const Carrito = () => {
  const {
    carrito,
    calculoBackend,
    avisoFusion,
    limpiarAvisoFusion,
    actualizarCantidad,
    eliminarDelCarrito,
    calcularCarrito,
    calculando,
    totalCarrito,
    puedeComprar,
  } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (carrito.length > 0) {
      calcularCarrito();
    }
  }, [carrito, calcularCarrito]);

  const irAPagar = () => {
    if (!user) navigate('/auth', { state: { from: '/carrito' } });
    else navigate('/checkout');
  };

  const obtenerDatosLinea = (item) => {
    const lineasBackend = Array.isArray(calculoBackend?.items) ? calculoBackend.items : [];
    const match = lineasBackend.find(
      (linea) => (linea.producto_id ?? linea.id) === (item.id ?? item.producto_id)
    );
    const precioUnitario =
      typeof match?.precio_unitario_clp === 'number'
        ? match.precio_unitario_clp
        : typeof match?.precio === 'number'
          ? match.precio
          : item.precio;
    const subtotal =
      typeof match?.subtotal_clp === 'number'
        ? match.subtotal_clp
        : precioUnitario * item.cantidad;

    return {
      precioUnitario,
      subtotal,
      moneda: match?.moneda || item.moneda || 'CLP',
      mensaje: match?.mensaje || null,
    };
  };

  if (carrito.length === 0) {
    return (
      <div className="text-center mt-5">
        <h2>Tu carrito está vacío</h2>
        <p className="text-muted">Aún no has agregado ningún producto a tu carrito de compras.</p>
        {avisoFusion.length > 0 && (
          <div className="alert alert-warning text-start mx-auto" style={{ maxWidth: '600px' }} role="alert">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <strong>Ajustes de stock tras iniciar sesión:</strong>
                <ul className="mb-0 mt-1">
                  {avisoFusion.map((aj, idx) => (
                    <li key={aj.producto_id || idx}>{aj.mensaje}</li>
                  ))}
                </ul>
              </div>
              <button type="button" className="btn-close" aria-label="Cerrar" onClick={limpiarAvisoFusion} />
            </div>
          </div>
        )}
        <Link to="/catalogo" className="btn btn-primary mt-3">Volver al Catálogo</Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4">Carrito de Compras</h2>

      {avisoFusion.length > 0 && (
        <div className="alert alert-warning" role="alert">
          <div className="d-flex justify-content-between align-items-start">
            <div>
              <strong>Se ajustaron cantidades por disponibilidad de stock:</strong>
              <ul className="mb-0 mt-1">
                {avisoFusion.map((aj, idx) => (
                  <li key={aj.producto_id || idx}>{aj.mensaje}</li>
                ))}
              </ul>
            </div>
            <button type="button" className="btn-close" aria-label="Cerrar" onClick={limpiarAvisoFusion} />
          </div>
        </div>
      )}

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
            {carrito.map((item) => {
              const { precioUnitario, subtotal, moneda, mensaje } = obtenerDatosLinea(item);
              return (
                <tr key={item.id}>
                  <td>
                    <div className="d-flex align-items-center">
                      <img
                        src={item.imagen}
                        alt={item.nombre}
                        style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                        className="me-3 rounded"
                      />
                      <div>
                        <div className="fw-bold">{item.nombre}</div>
                        {mensaje && <small className="text-warning-emphasis d-block">{mensaje}</small>}
                      </div>
                    </div>
                  </td>
                  <td>{moneda} ${precioUnitario.toLocaleString('es-CL')}</td>
                  <td>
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
                        disabled={item.cantidad >= item.disponible}
                      >+</button>
                    </div>
                  </td>
                  <td className="fw-bold text-primary">
                    {moneda} ${subtotal.toLocaleString('es-CL')}
                  </td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => eliminarDelCarrito(item.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="row justify-content-end mt-4">
        <div className="col-md-4">
          <div className="card shadow-sm">
            <div className="card-body d-flex justify-content-between align-items-center">
              <h4 className="mb-0">Total:</h4>
              <h3 className="mb-0 text-success">
                {calculando ? 'Calculando...' : `CLP $${totalCarrito.toLocaleString('es-CL')}`}
              </h3>
            </div>
            <div className="card-footer bg-white border-0 d-grid">
              <button className="btn btn-success btn-lg" onClick={irAPagar} disabled={!puedeComprar}>
                {user ? 'Proceder al Pago' : 'Iniciar sesión para pagar'}
              </button>
              {!puedeComprar && <small className="text-muted mt-2">Las cuentas administradoras no pueden comprar.</small>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Carrito;