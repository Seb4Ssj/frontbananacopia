import { useContext, useEffect } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { CartContext } from '../contexts/CartContext';

// ms-comercio redirige aquí tras validar con Webpay:
//   /pago/resultado?estado=ok|rechazado|cancelado|error&orden=<id>
const MENSAJES = {
  rechazado: {
    titulo: 'Tu pago fue rechazado',
    texto: 'El banco no autorizó la transacción. No se realizó ningún cobro. Puedes intentar con otra tarjeta.',
  },
  cancelado: {
    titulo: 'Cancelaste el pago',
    texto: 'No se realizó ningún cobro y tu carrito sigue intacto.',
  },
  error: {
    titulo: 'No pudimos confirmar tu pago',
    texto: 'Ocurrió un problema al validar la transacción. Si ves un cobro en tu tarjeta, contáctanos con el número de orden.',
  },
};

const PagoResultado = () => {
  const [params] = useSearchParams();
  const { vaciarCarrito } = useContext(CartContext);
  const estado = params.get('estado');
  const orden = params.get('orden');

  // Solo un pago confirmado vacía el carrito.
  useEffect(() => {
    if (estado === 'ok') vaciarCarrito();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado]);

  if (estado === 'ok' && orden) {
    return <Navigate to={`/resumen?orden=${encodeURIComponent(orden)}`} replace />;
  }

  const m = MENSAJES[estado] || MENSAJES.error;
  return (
    <div className="container mt-5 mb-5 text-center">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card border-0 shadow-sm p-5">
            <div
              className="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-4"
              style={{ width: '80px', height: '80px', fontSize: '40px' }}
              aria-hidden="true"
            >
              ✕
            </div>
            <h2 className="fw-bold mb-3" role="alert">{m.titulo}</h2>
            <p className="text-muted mb-2">{m.texto}</p>
            {orden && <p className="small text-muted mb-4">Orden: #{orden}</p>}
            <Link to="/checkout" className="btn btn-primary btn-lg w-100 mb-2">Volver al pago</Link>
            <Link to="/carrito" className="btn btn-outline-secondary w-100">Revisar carrito</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PagoResultado;
