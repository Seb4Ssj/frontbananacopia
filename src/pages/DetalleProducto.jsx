import { useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CartContext } from '../contexts/CartContext';

const DetalleProducto = () => {
  const { id } = useParams(); // Obtenemos el ID de la URL
  const { agregarAlCarrito, carrito } = useContext(CartContext);
  
  // Cantidad local antes de agregar al carrito
  const [cantidadAEnviar, setCantidadAEnviar] = useState(1);

  // MOCK: Simulamos la respuesta de MongoDB para este ID específico
  const mockDB = {
    "prod-001": {
      id: "prod-001",
      nombre: "Microcontrolador ESP32",
      descripcion: "Potente microcontrolador con WiFi y Bluetooth integrado, ideal para proyectos de IoT, robótica y automatización. Compatible con Arduino IDE y MicroPython.",
      precio: 6500,
      moneda: "CLP",
      stock_fisico: 15,
      imagenes: [
        "https://placehold.co/600x400/e3f2fd/084298?text=ESP32+Principal",
        "https://placehold.co/600x400/e3f2fd/084298?text=Vista+Frontal",
        "https://placehold.co/600x400/e3f2fd/084298?text=Pines",
        "https://placehold.co/600x400/e3f2fd/084298?text=Empaque"
      ]
    },
    // añadir desde esta linea para los demas productos
  };

  const producto = mockDB[id];

  // Estado para la galería
  const [imagenPrincipal, setImagenPrincipal] = useState(producto?.imagenes[0]);

  // Manejo de error si el producto no existe o está inactivo
  if (!producto) {
    return (
      <div className="text-center mt-5">
        <h2>Producto no encontrado</h2>
        <p className="text-muted">El producto que buscas no existe o fue desactivado.</p>
        <Link to="/catalogo" className="btn btn-primary mt-3">Volver al Catálogo</Link>
      </div>
    );
  }

  // Calculamos cuánto stock le queda a este usuario si ya tiene unidades en su carrito
  const itemEnCarrito = carrito.find(item => item.id === producto.id);
  const cantidadYaEnCarrito = itemEnCarrito ? itemEnCarrito.cantidad : 0;
  const stockDisponibleReal = producto.stock_fisico - cantidadYaEnCarrito;
  const sinStock = stockDisponibleReal <= 0;

  const handleAgregar = () => {
    agregarAlCarrito(producto, cantidadAEnviar);
    setCantidadAEnviar(1);
  };

  return (
    <div className="container mt-4">
      {/* Botón para volver */}
      <Link to="/catalogo" className="btn btn-outline-secondary mb-4">
        &larr; Volver al Catálogo
      </Link>

      <div className="row">
        {/* Columna Izquierda: Galería de Imágenes*/}
        <div className="col-md-6 mb-4">
          <div className="card shadow-sm border-0">
            {/* Imagen Principal */}
            <img 
              src={imagenPrincipal} 
              alt={producto.nombre} 
              className="card-img-top p-2 rounded"
              style={{ height: '400px', objectFit: 'contain' }}
            />
            {/* Miniaturas */}
            <div className="card-body d-flex justify-content-center gap-2">
              {producto.imagenes.map((img, index) => (
                <img 
                  key={index}
                  src={img} 
                  alt={`Vista ${index + 1}`}
                  className={`border rounded cursor-pointer ${imagenPrincipal === img ? 'border-primary border-2' : ''}`}
                  style={{ width: '80px', height: '60px', objectFit: 'cover', cursor: 'pointer' }}
                  onClick={() => setImagenPrincipal(img)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Columna Derecha: Información y Compra */}
        <div className="col-md-6">
          <h2 className="fw-bold mb-3">{producto.nombre}</h2>
          
          <h3 className="text-primary mb-4">
            {producto.moneda} ${producto.precio.toLocaleString('es-CL')}
          </h3>
          
          <p className="lead fs-6 text-secondary mb-4">
            {producto.descripcion}
          </p>

          <hr />

          <div className="mb-4">
            {sinStock ? (
              <h5 className="text-danger fw-bold">Producto Agotado</h5>
            ) : (
              <h5 className="text-success">
                Stock disponible: {stockDisponibleReal} unidades
              </h5>
            )}
          </div>

          {/* Selector de cantidad y Botón */}
          <div className="d-flex gap-3 align-items-center mb-4">
            <div className="input-group" style={{ width: '130px' }}>
              <button 
                className="btn btn-outline-secondary" 
                onClick={() => setCantidadAEnviar(c => Math.max(1, c - 1))}
                disabled={sinStock || cantidadAEnviar <= 1}
              >-</button>
              <span className="input-group-text bg-white fw-bold">{cantidadAEnviar}</span>
              <button 
                className="btn btn-outline-secondary" 
                onClick={() => setCantidadAEnviar(c => Math.min(stockDisponibleReal, c + 1))}
                disabled={sinStock || cantidadAEnviar >= stockDisponibleReal}
              >+</button>
            </div>

            <button 
              className="btn btn-primary btn-lg flex-grow-1"
              disabled={sinStock}
              onClick={handleAgregar}
            >
              Agregar al Carrito
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DetalleProducto;