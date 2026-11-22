import { Link } from 'react-router-dom';

const Resumen = () => {
  // Generamos un número de orden aleatorio para simular la compra
  const numeroOrden = Math.floor(Math.random() * 1000000);
  const fechaActual = new Date().toLocaleDateString('es-CL');

  return (
    <div className="container mt-5 mb-5 text-center">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card border-0 shadow-sm p-5">
            
            {/* Ícono de Éxito */}
            <div className="mb-4">
              <div 
                className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center mx-auto"
                style={{ width: '80px', height: '80px', fontSize: '40px' }}
              >
                ✓
              </div>
            </div>

            <h2 className="fw-bold text-success mb-3">¡Pago Exitoso!</h2>
            <h4 className="mb-4">Tu orden ha sido confirmada</h4>

            <div className="bg-light p-4 rounded mb-4 text-start">
              <p className="mb-2"><strong>Número de Orden:</strong> #{numeroOrden}</p>
              <p className="mb-2"><strong>Fecha:</strong> {fechaActual}</p>
              <p className="mb-0">
                Hemos enviado un comprobante con los detalles de tu compra y la información de envío a tu correo electrónico.
              </p>
            </div>

            <p className="text-muted mb-4">
              El tiempo estimado de preparación es de 24 a 48 horas hábiles. Te notificaremos cuando tu pedido esté en camino.
            </p>

            <Link to="/catalogo" className="btn btn-primary btn-lg w-100">
              Seguir Comprando
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Resumen;