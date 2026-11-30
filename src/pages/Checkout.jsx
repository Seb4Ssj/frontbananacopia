import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../contexts/CartContext';
import { pagosService } from '../services/pagosService';

const Checkout = () => {
  const { carrito, totalCarrito } = useContext(CartContext);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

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

  // HU-13: inicia la transacción en ms-comercio y redirige a Webpay (sandbox).
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (datosEnvio.metodoPago !== 'tarjeta') {
      setError('Por ahora solo está disponible el pago con tarjeta (Webpay).');
      return;
    }
    setEnviando(true);
    try {
      const { url, token } = await pagosService.iniciarWebpay(
  pagosService.ordenPrueba || 'SIM-001', datosEnvio.correo);
      pagosService.irAWebpay(url, token); // sale de la app hacia Webpay
    } catch (err) {
      setError(err.message || 'No pudimos iniciar el pago. Intenta nuevamente.');
      setEnviando(false);
    }
  };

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

              {error && <div className="alert alert-danger" role="alert">{error}</div>}

              <button type="submit" className="btn btn-success w-100 btn-lg mt-2" disabled={enviando}>
                {enviando ? 'Redirigiendo a Webpay...' : 'Confirmar y Pagar'}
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
