import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { CartContext } from '../contexts/CartContext';
import { ordenesService } from '../services/ordenesService';
import { pagosService } from '../services/pagosService';

const DURACION_ORDEN_SEGUNDOS = 15 * 60;

const Checkout = () => {
  const { user } = useContext(AuthContext);
  const { carrito, totalCarrito } = useContext(CartContext);
  const [ordenActiva, setOrdenActiva] = useState(null);
  const [segundosRestantes, setSegundosRestantes] = useState(DURACION_ORDEN_SEGUNDOS);
  const [creandoOrden, setCreandoOrden] = useState(false);
  const [cancelandoOrden, setCancelandoOrden] = useState(false);
  const [errorOrden, setErrorOrden] = useState('');
  const [mensajeOrden, setMensajeOrden] = useState('');
  const cierreEnCurso = useRef(false);

  // Estado local con ciudad y comuna separados
  const [datosEnvio, setDatosEnvio] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    telefono: '',
    region: '',
    ciudad: '',
    comuna: '',
    direccion: '',
    metodoPago: 'tarjeta'
  });

  const handleChange = (e) => {
    setDatosEnvio({ ...datosEnvio, [e.target.name]: e.target.value });
  };

  const cerrarOrdenActiva = useCallback(async (ordenId, mensaje) => {
    if (cierreEnCurso.current) return;
    cierreEnCurso.current = true;
    setCancelandoOrden(true);
    setErrorOrden('');
    setMensajeOrden('');

    try {
      await ordenesService.cerrarOrden(ordenId, 'CANCELADA');
      setOrdenActiva(null);
      setMensajeOrden(mensaje);
    } catch (error) {
      setErrorOrden(error?.message || 'No se pudo cerrar la orden. Inténtalo nuevamente.');
    } finally {
      setCancelandoOrden(false);
      cierreEnCurso.current = false;
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (creandoOrden || ordenActiva) return;

    if (datosEnvio.metodoPago !== 'tarjeta') {
      setErrorOrden('Por ahora solo está disponible el pago con tarjeta (Webpay).');
      return;
    }

    setCreandoOrden(true);
    setErrorOrden('');
    setMensajeOrden('');

    try {
      const data = await ordenesService.iniciarCheckout({
        usuario_id: user?.id,
        items: carrito.map((item) => ({
          producto_id: String(item.producto_id ?? item.id),
          nombre_producto: item.nombre,
          precio_unitario: Number(item.precio ?? 0),
          cantidad: Number(item.cantidad),
        })),
      });

      const ordenId = data?.ordenId ?? data?.orden_id ?? data?.id ?? null;
      if (ordenId === null) {
        throw new Error('El servidor no devolvió el identificador de la orden.');
      }

      const expiracion = data?.expiresAt ?? data?.expira_en ?? data?.expires_at ?? null;
      const expiracionMs = expiracion ? new Date(expiracion).getTime() : Number.NaN;
      const expiraEn = Number.isFinite(expiracionMs)
        ? expiracionMs
        : Date.now() + DURACION_ORDEN_SEGUNDOS * 1000;

      cierreEnCurso.current = false;
      setOrdenActiva({ ordenId, expiraEn });
      setSegundosRestantes(Math.max(0, Math.ceil((expiraEn - Date.now()) / 1000)));

      // HU-13: inicia la transacción en ms-comercio con la orden recién creada y redirige a Webpay.
      const { url, token } = await pagosService.iniciarWebpay(String(ordenId), datosEnvio.correo);
      pagosService.irAWebpay(url, token);
    } catch (error) {
      setErrorOrden(error?.message || 'No se pudo iniciar el checkout. Inténtalo nuevamente.');
    } finally {
      setCreandoOrden(false);
    }
  };

  useEffect(() => {
    if (!ordenActiva) return undefined;

    let intervalo;
    const actualizarTemporizador = () => {
      const restantes = Math.max(0, Math.ceil((ordenActiva.expiraEn - Date.now()) / 1000));
      setSegundosRestantes(restantes);

      if (restantes === 0) {
        if (intervalo) window.clearInterval(intervalo);
        void cerrarOrdenActiva(
          ordenActiva.ordenId,
          'El tiempo de la orden venció. La orden fue cancelada y se liberó la reserva.'
        );
        return true;
      }
      return false;
    };

    if (!actualizarTemporizador()) {
      intervalo = window.setInterval(actualizarTemporizador, 1000);
    }

    return () => {
      if (intervalo) window.clearInterval(intervalo);
    };
  }, [ordenActiva, cerrarOrdenActiva]);

  const minutosFormateados = String(Math.floor(segundosRestantes / 60)).padStart(2, '0');
  const segundosFormateados = String(segundosRestantes % 60).padStart(2, '0');

  if (carrito.length === 0) {
    return (
      <div className="text-center mt-5">
        <h2>No hay nada que pagar</h2>
        <p className="text-muted">Tu carrito está vacío.</p>
        <Link to="/catalogo" className="btn btn-primary mt-3">Ir de compras</Link>
      </div>
    );
  }

  const regionesChile = [
    "Región de Arica y Parinacota",
    "Región de Tarapacá",
    "Región de Antofagasta",
    "Región de Atacama",
    "Región de Coquimbo",
    "Región de Valparaíso",
    "Región Metropolitana de Santiago",
    "Región del Libertador General Bernardo O'Higgins",
    "Región del Maule",
    "Región de Ñuble",
    "Región del Biobío",
    "Región de La Araucanía",
    "Región de Los Ríos",
    "Región de Los Lagos",
    "Región de Aysén del General Carlos Ibáñez del Campo",
    "Región de Magallanes y de la Antártica Chilena"
  ];

  return (
    <div className="row mt-4">
      <h2 className="mb-4">Finalizar Compra</h2>

      <div className="col-md-8 mb-4">
        <div className="card shadow-sm border-0">
          <div className="card-header bg-white pt-3 pb-2 border-bottom">
            <h5 className="mb-0">Datos de Contacto y Envío</h5>
          </div>
          <div className="card-body p-4">
            <form onSubmit={handleSubmit}>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label">Nombre</label>
                  <input type="text" className="form-control" name="nombre" value={datosEnvio.nombre} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Apellido</label>
                  <input type="text" className="form-control" name="apellido" value={datosEnvio.apellido} onChange={handleChange} required />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label">Correo Electrónico</label>
                  <input type="email" className="form-control" name="correo" value={datosEnvio.correo} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Número de Teléfono</label>
                  <div className="input-group">
                    <span className="input-group-text">+56</span>
                    <input type="tel" className="form-control" name="telefono" placeholder="9 1234 5678" value={datosEnvio.telefono} onChange={handleChange} required />
                  </div>
                </div>
              </div>

              <hr className="my-4" />

              {/* Región, Ciudad y Comuna divididos en 3 columnas */}
              <div className="row mb-3">
                <div className="col-md-4">
                  <label className="form-label">Región</label>
                  <select className="form-select" name="region" value={datosEnvio.region} onChange={handleChange} required>
                    <option value="">Selecciona...</option>
                    {regionesChile.map((region, index) => (
                      <option key={index} value={region}>{region}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Ciudad</label>
                  <input type="text" className="form-control" name="ciudad" placeholder="Ej: Santiago" value={datosEnvio.ciudad} onChange={handleChange} required />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Comuna</label>
                  <input type="text" className="form-control" name="comuna" placeholder="Ej: Peñalolén" value={datosEnvio.comuna} onChange={handleChange} required />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label">Dirección de Envío</label>
                <input type="text" className="form-control" name="direccion" placeholder="Ej: Av. Providencia 1234, Depto 502" value={datosEnvio.direccion} onChange={handleChange} required />
              </div>

              <hr className="my-4" />

              <div className="mb-4">
                <label className="form-label fw-bold">Método de Pago</label>
                <select className="form-select" name="metodoPago" value={datosEnvio.metodoPago} onChange={handleChange}>
                  <option value="tarjeta">Tarjeta de Crédito / Débito (Webpay)</option>
                  <option value="transferencia">Transferencia Bancaria</option>
                  <option value="mercadopago">Mercado Pago</option>
                </select>
              </div>

              {mensajeOrden && <div className="alert alert-success mt-3" role="status">{mensajeOrden}</div>}
              {errorOrden && <div className="alert alert-danger mt-3" role="alert">{errorOrden}</div>}

              {ordenActiva && (
                <div className="alert alert-warning mt-3" role="status">
                  <p className="mb-2">
                    Orden #{ordenActiva.ordenId} activa. Tiempo restante: {minutosFormateados}:{segundosFormateados}
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={() => cerrarOrdenActiva(
                      ordenActiva.ordenId,
                      'La orden fue cancelada y se liberó la reserva.'
                    )}
                    disabled={cancelandoOrden}
                  >
                    {cancelandoOrden ? 'Cancelando orden...' : 'Cancelar orden'}
                  </button>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-success w-100 btn-lg mt-2"
                disabled={creandoOrden || Boolean(ordenActiva)}
              >
                {creandoOrden ? 'Procesando...' : ordenActiva ? 'Orden activa' : 'Confirmar y Pagar'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="col-md-4">
        <div className="card shadow-sm border-0 position-sticky" style={{ top: '20px' }}>
          <div className="card-header bg-white pt-3 pb-2 border-bottom">
            <h5 className="mb-0">Resumen del Pedido</h5>
          </div>
          <div className="card-body p-0">
            <ul className="list-group list-group-flush">
              {carrito.map(item => (
                <li key={item.id} className="list-group-item d-flex justify-content-between align-items-center p-3">
                  <div>
                    <h6 className="my-0">{item.nombre}</h6>
                    <small className="text-muted">Cantidad: {item.cantidad}</small>
                  </div>
                  <span className="text-secondary fw-medium">
                    ${(item.precio * item.cantidad).toLocaleString('es-CL')}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="card-footer bg-light p-3">
            <div className="d-flex justify-content-between fw-bold fs-5">
              <span>Total (CLP)</span>
              <span className="text-success">${totalCarrito.toLocaleString('es-CL')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
