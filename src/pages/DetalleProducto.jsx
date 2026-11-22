import { useState, useContext, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CartContext } from '../contexts/CartContext';
import { productosService } from '../services/productosService';

const NoEncontrado = () => (
  <div className="text-center mt-5">
    <h2>Producto no encontrado</h2>
    <p className="text-muted">El producto que buscas no existe o fue desactivado.</p>
    <Link to="/catalogo" className="btn btn-primary mt-3">Volver al Catálogo</Link>
  </div>
);

const DetalleProducto = () => {
  const { id } = useParams();
  const { agregarAlCarrito, carrito, puedeComprar } = useContext(CartContext);
  const [producto, setProducto] = useState(undefined); // undefined = cargando, null = no existe
  const [imagenPrincipal, setImagenPrincipal] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    let activo = true;
    productosService.obtenerPublico(id)
      .then((p) => { if (activo) { setProducto(p); setImagenPrincipal(p.imagenes[0]); setCantidad(1); } })
      .catch(() => { if (activo) setProducto(null); });
    return () => { activo = false; };
  }, [id]);

  if (producto === undefined) return <div className="text-center mt-5"><div className="spinner-border" role="status" /></div>;
  if (producto === null) return <NoEncontrado />;

  const enCarrito = carrito.find((i) => i.id === producto.id)?.cantidad ?? 0;
  const restante = producto.disponible - enCarrito;
  const sinStock = restante <= 0;

  const handleAgregar = () => {
    const r = agregarAlCarrito(producto, cantidad);
    setAviso(r.ok ? 'Producto agregado al carrito.' : r.mensaje);
    if (r.ok) setCantidad(1);
  };

  return (
    <div className="container mt-4">
      <Link to="/catalogo" className="btn btn-outline-secondary mb-4">&larr; Volver al Catálogo</Link>

      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card shadow-sm border-0">
            <img
              src={imagenPrincipal}
              alt={producto.nombre}
              className="card-img-top p-2 rounded"
              style={{ height: '400px', objectFit: 'contain' }}
            />
            <div className="card-body d-flex justify-content-center gap-2 flex-wrap">
              {producto.imagenes.map((img, index) => (
                <button
                  key={index}
                  type="button"
                  className="p-0 border-0 bg-transparent"
                  onClick={() => setImagenPrincipal(img)}
                  aria-label={`Ver imagen ${index + 1} de ${producto.imagenes.length}`}
                >
                  <img
                    src={img}
                    alt={`${producto.nombre}, vista ${index + 1}`}
                    className={`border rounded ${imagenPrincipal === img ? 'border-primary border-2' : ''}`}
                    style={{ width: '80px', height: '60px', objectFit: 'cover' }}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <h2 className="fw-bold mb-3">{producto.nombre}</h2>
          <h3 className="text-primary mb-4">{producto.moneda} ${producto.precio.toLocaleString('es-CL')}</h3>
          <p className="lead fs-6 text-secondary mb-4">{producto.descripcion}</p>
          <hr />

          <div className="mb-4">
            {producto.disponible <= 0 ? (
              <h5 className="text-danger fw-bold">Producto Agotado</h5>
            ) : (
              <h5 className="text-success">Stock disponible: {producto.disponible} unidades</h5>
            )}
          </div>

          <div className="d-flex gap-3 align-items-center mb-2">
            <div className="input-group" style={{ width: '130px' }}>
              <button className="btn btn-outline-secondary" aria-label="Disminuir cantidad"
                onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                disabled={sinStock || cantidad <= 1}>-</button>
              <span className="input-group-text bg-white fw-bold">{cantidad}</span>
              <button className="btn btn-outline-secondary" aria-label="Aumentar cantidad"
                onClick={() => setCantidad((c) => Math.min(restante, c + 1))}
                disabled={sinStock || cantidad >= restante}>+</button>
            </div>

            <button
              className="btn btn-primary btn-lg flex-grow-1"
              disabled={sinStock || !puedeComprar}
              onClick={handleAgregar}
            >
              Agregar al Carrito
            </button>
          </div>
          {!puedeComprar && <p className="small text-muted">Las cuentas administradoras no pueden comprar.</p>}
          <p className="small" role="status">{aviso}</p>
        </div>
      </div>
    </div>
  );
};

export default DetalleProducto;
