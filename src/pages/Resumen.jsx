import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { pagosService } from '../services/pagosService';

const clp = (n) => `$${Number(n || 0).toLocaleString('es-CL')}`;

// Los ítems vienen de la orden del backend; se tolera más de un nombre de campo
// hasta que la orden real fije el formato definitivo.
const subtotal = (i) => i.subtotal ?? (i.precio_unitario ?? i.precio ?? 0) * (i.cantidad ?? 1);

const Resumen = () => {
  const [params] = useSearchParams();
  const orden = params.get('orden');
  const [datos, setDatos] = useState(undefined); // undefined = cargando
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orden) { setDatos(null); return undefined; }
    let activo = true;
    pagosService.obtenerResumen(orden)
      .then((r) => { if (activo) setDatos(r); })
      .catch((e) => { if (activo) { setError(e.message); setDatos(null); } });
    return () => { activo = false; };
  }, [orden]);

  if (datos === undefined) {
    return <div className="text-center mt-5"><div className="spinner-border" role="status" /></div>;
  }

  if (datos === null) {
    return (
      <div className="container mt-5 text-center">
        <h2>No encontramos esta orden</h2>
        <p className="text-muted">{error || 'Falta el número de orden en el enlace.'}</p>
        <Link to="/catalogo" className="btn btn-primary mt-3">Ir al catálogo</Link>
      </div>
    );
  }

  const pagada = datos.estado_pago === 'CONFIRMADO';
  const fecha = datos.fecha_pago ? new Date(datos.fecha_pago).toLocaleString('es-CL') : null;

  return (
    <div className="container mt-5 mb-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card border-0 shadow-sm p-5">
            <div className="text-center mb-4">
              <div
                className={`${pagada ? 'bg-success' : 'bg-warning'} text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3`}
                style={{ width: '80px', height: '80px', fontSize: '40px' }}
                aria-hidden="true"
              >
                {pagada ? '✓' : '!'}
              </div>
              <h2 className={`fw-bold ${pagada ? 'text-success' : 'text-warning'}`}>
                {pagada ? '¡Pago exitoso!' : 'Pago pendiente de confirmación'}
              </h2>
              <h4 className="mb-0">{pagada ? 'Tu orden ha sido confirmada' : 'Aún no confirmamos tu pago'}</h4>
            </div>

            <div className="bg-light p-4 rounded mb-4">
              <p className="mb-2"><strong>Número de orden:</strong> #{datos.orden_id}</p>
              {fecha && <p className="mb-2"><strong>Fecha de pago:</strong> {fecha}</p>}
              {datos.autorizacion && <p className="mb-2"><strong>Código de autorización:</strong> {datos.autorizacion}</p>}
              {datos.tarjeta_ultimos4 && <p className="mb-0"><strong>Tarjeta:</strong> terminada en {String(datos.tarjeta_ultimos4).slice(-4)}</p>}
            </div>

            <h5 className="mb-3">Detalle de la compra</h5>
            <ul className="list-group list-group-flush mb-3">
              {(datos.items || []).map((i, idx) => (
                <li key={i.sku ?? i.id ?? idx} className="list-group-item d-flex justify-content-between px-0">
                  <span>{i.nombre ?? i.sku ?? 'Producto'} <small className="text-muted">x{i.cantidad}</small></span>
                  <span>{clp(subtotal(i))}</span>
                </li>
              ))}
              <li className="list-group-item d-flex justify-content-between px-0 fw-bold fs-5">
                <span>Total pagado ({datos.moneda})</span>
                <span className="text-success">{clp(datos.total)}</span>
              </li>
            </ul>

            {pagada && (
              <p className="text-muted small mb-4">
                Enviamos el comprobante a tu correo. El tiempo estimado de preparación es de 24 a 48 horas hábiles.
              </p>
            )}

            <Link to="/catalogo" className="btn btn-primary btn-lg w-100">Seguir comprando</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Resumen;
