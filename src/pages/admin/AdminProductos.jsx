import { useCallback, useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { productosService } from '../../services/productosService';
import FormField from '../../components/FormField';

const VACIO = { nombre: '', descripcion: '', precio: '', stock_fisico: '', imagenesTexto: '', activo: true };

const AdminProductos = () => {
  const { refrescar } = useContext(AuthContext);
  const [productos, setProductos] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [form, setForm] = useState(null); // { modo, id?, datos }
  const [errores, setErrores] = useState({});
  const [stockForm, setStockForm] = useState(null); // { id, valor }
  const [errorStock, setErrorStock] = useState('');
  const [mensaje, setMensaje] = useState(null);

  const cargar = useCallback(async () => {
    try {
      const [p, m] = await Promise.all([productosService.listarAdmin(), productosService.listarMovimientos()]);
      setProductos(p); setMovimientos(m);
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: e.message });
      if ([401, 403].includes(e.status)) refrescar();
    }
  }, [refrescar]);

  useEffect(() => { cargar(); }, [cargar]);

  const abrirCrear = () => { setForm({ modo: 'crear', datos: VACIO }); setErrores({}); setMensaje(null); };
  const abrirEditar = (p) => {
    setForm({ modo: 'editar', id: p.id, datos: { nombre: p.nombre, descripcion: p.descripcion, precio: p.precio, imagenesTexto: p.imagenes.join('\n') } });
    setErrores({}); setMensaje(null);
  };

  const set = (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm({ ...form, datos: { ...form.datos, [e.target.name]: v } });
  };

  const guardar = async (e) => {
    e.preventDefault();
    setErrores({}); setMensaje(null);
    const d = form.datos;
    const payload = { ...d, imagenes: String(d.imagenesTexto).split('\n').map((s) => s.trim()).filter(Boolean) };
    try {
      if (form.modo === 'crear') await productosService.crear(payload);
      else await productosService.editar(form.id, payload);
      setMensaje({ tipo: 'success', texto: form.modo === 'crear' ? 'Producto creado.' : 'Producto actualizado.' });
      setForm(null);
      await cargar();
    } catch (err) {
      setErrores(err.fields || {});
      if (!err.fields || !Object.keys(err.fields).length) setMensaje({ tipo: 'danger', texto: err.message });
      if ([401, 403].includes(err.status)) refrescar();
    }
  };

  const alternar = async (p) => {
    setMensaje(null);
    try {
      await productosService.cambiarEstado(p.id, !p.activo);
      setMensaje({ tipo: 'success', texto: p.activo ? 'Producto desactivado.' : 'Producto activado.' });
      await cargar();
    } catch (err) { setMensaje({ tipo: 'danger', texto: err.message }); }
  };

  const guardarStock = async (e) => {
    e.preventDefault();
    setErrorStock('');
    try {
      await productosService.ajustarStock(stockForm.id, stockForm.valor);
      setStockForm(null);
      setMensaje({ tipo: 'success', texto: 'Stock actualizado y registrado.' });
      await cargar();
    } catch (err) { setErrorStock(err.fields?.stock_fisico || err.message); }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h4 mb-0">Productos</h2>
        <button className="btn btn-primary" onClick={abrirCrear}>Crear producto</button>
      </div>

      {mensaje && <div className={`alert alert-${mensaje.tipo}`} role={mensaje.tipo === 'danger' ? 'alert' : 'status'}>{mensaje.texto}</div>}

      {form && (
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <h3 className="h5">{form.modo === 'crear' ? 'Nuevo producto' : `Editar ${form.id}`}</h3>
            <form onSubmit={guardar} noValidate>
              <FormField label="Nombre" name="nombre" value={form.datos.nombre} onChange={set} error={errores.nombre} />
              <FormField label="Descripción" name="descripcion" as="textarea" rows="3" value={form.datos.descripcion} onChange={set} error={errores.descripcion} />
              <div className="row">
                <div className="col-md-6">
                  <FormField label="Precio (CLP)" name="precio" type="number" min="1" step="1" value={form.datos.precio} onChange={set} error={errores.precio} />
                </div>
                {form.modo === 'crear' && (
                  <div className="col-md-6">
                    <FormField label="Stock físico inicial" name="stock_fisico" type="number" min="0" step="1" value={form.datos.stock_fisico} onChange={set} error={errores.stock_fisico} />
                  </div>
                )}
              </div>
              <FormField label="Imágenes (una URL por línea, entre 4 y 6)" name="imagenesTexto" as="textarea" rows="5"
                value={form.datos.imagenesTexto} onChange={set} error={errores.imagenes}
                help="La primera es la imagen principal. Se usa el nombre del producto como texto alternativo." />
              {form.modo === 'crear' && (
                <div className="form-check mb-3">
                  <input className="form-check-input" type="checkbox" id="f-activo" name="activo" checked={form.datos.activo} onChange={set} />
                  <label className="form-check-label" htmlFor="f-activo">Publicar en el catálogo</label>
                </div>
              )}
              <button className="btn btn-success me-2">Guardar</button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => setForm(null)}>Cancelar</button>
            </form>
          </div>
        </div>
      )}

      {stockForm && (
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <h3 className="h5">Ajustar stock de {stockForm.nombre}</h3>
            <p className="small text-muted mb-2">Reservado actualmente: {stockForm.reservado}. El nuevo stock físico no puede ser menor.</p>
            <form onSubmit={guardarStock} noValidate className="d-flex gap-2 align-items-start">
              <div style={{ width: '200px' }}>
                <FormField label="Nuevo stock físico" name="stock_fisico" type="number" min="0" step="1"
                  value={stockForm.valor} onChange={(e) => setStockForm({ ...stockForm, valor: e.target.value })} error={errorStock} />
              </div>
              <div className="pt-4 mt-2">
                <button className="btn btn-success me-2">Guardar</button>
                <button type="button" className="btn btn-outline-secondary" onClick={() => { setStockForm(null); setErrorStock(''); }}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-light">
            <tr><th>Producto</th><th>Precio</th><th>Físico</th><th>Reservado</th><th>Disponible</th><th>Estado</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="d-flex align-items-center">
                    <img src={p.imagenes[0]} alt="" style={{ width: 48, height: 36, objectFit: 'cover' }} className="me-2 rounded" />
                    <div><div className="fw-semibold">{p.nombre}</div><small className="text-muted">{p.id}</small></div>
                  </div>
                </td>
                <td>{p.moneda} ${p.precio.toLocaleString('es-CL')}</td>
                <td>{p.stock_fisico}</td>
                <td>{p.stock_reservado}</td>
                <td>{p.disponible <= 0 ? <span className="text-danger">Agotado</span> : p.disponible}</td>
                <td><span className={`badge text-bg-${p.activo ? 'success' : 'secondary'}`}>{p.activo ? 'Activo' : 'Inactivo'}</span></td>
                <td className="text-nowrap">
                  <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => abrirEditar(p)}>Editar</button>
                  <button className="btn btn-sm btn-outline-primary me-1"
                    onClick={() => { setStockForm({ id: p.id, nombre: p.nombre, reservado: p.stock_reservado, valor: p.stock_fisico }); setErrorStock(''); }}>Stock</button>
                  <button className={`btn btn-sm btn-outline-${p.activo ? 'danger' : 'success'}`} onClick={() => alternar(p)}>
                    {p.activo ? 'Desactivar' : 'Activar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="h5 mt-4">Historial de ajustes de stock</h3>
      {movimientos.length === 0 ? <p className="text-muted small">Aún no hay ajustes.</p> : (
        <div className="table-responsive">
          <table className="table table-sm">
            <thead><tr><th>Fecha</th><th>Producto</th><th>Anterior</th><th>Nuevo</th><th>Administrador</th></tr></thead>
            <tbody>
              {movimientos.slice(0, 10).map((m) => (
                <tr key={m.id}>
                  <td>{new Date(m.fecha).toLocaleString('es-CL')}</td><td>{m.productoNombre}</td>
                  <td>{m.anterior}</td><td>{m.nuevo}</td><td>{m.admin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminProductos;
