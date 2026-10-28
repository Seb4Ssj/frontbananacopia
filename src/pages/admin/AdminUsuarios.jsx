import { useCallback, useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { usersService } from '../../services/usersService';
import FormField from '../../components/FormField';

const VACIO = { nombre: '', apellido: '', correo: '', rol: 'CLIENTE' };
const BADGE = { ACTIVO: 'success', BLOQUEADO: 'danger', PENDIENTE: 'warning' };

const AdminUsuarios = () => {
  const { user: yo, refrescar } = useContext(AuthContext);
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState(null); // { modo: 'crear'|'editar', id?, datos }
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState(null); // { tipo, texto }
  const [enlace, setEnlace] = useState('');

  const cargar = useCallback(async () => {
    try { setUsuarios(await usersService.listar()); }
    catch (e) { setMensaje({ tipo: 'danger', texto: e.message }); if ([401, 403].includes(e.status)) refrescar(); }
  }, [refrescar]);

  useEffect(() => { cargar(); }, [cargar]);

  const ejecutar = async (fn, okTexto) => {
    setMensaje(null);
    try {
      await fn();
      if (okTexto) setMensaje({ tipo: 'success', texto: okTexto });
      await cargar();
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: e.message });
      if ([401, 403].includes(e.status)) refrescar();
    }
  };

  const guardar = async (e) => {
    e.preventDefault();
    setErrores({}); setMensaje(null); setEnlace('');
    try {
      if (form.modo === 'crear') {
        const r = await usersService.crear(form.datos);
        setEnlace(r.enlaceActivacion);
        setMensaje({ tipo: 'success', texto: 'Usuario creado. Quedó pendiente de activación.' });
      } else {
        await usersService.editar(form.id, form.datos);
        setMensaje({ tipo: 'success', texto: 'Usuario actualizado.' });
      }
      setForm(null);
      await cargar();
    } catch (err) {
      setErrores(err.fields || {});
      if (!err.fields || !Object.keys(err.fields).length) setMensaje({ tipo: 'danger', texto: err.message });
      if ([401, 403].includes(err.status)) refrescar();
    }
  };

  const set = (e) => setForm({ ...form, datos: { ...form.datos, [e.target.name]: e.target.value } });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="h4 mb-0">Usuarios</h2>
        <button className="btn btn-primary" onClick={() => { setForm({ modo: 'crear', datos: VACIO }); setErrores({}); setEnlace(''); }}>
          Crear usuario
        </button>
      </div>

      {mensaje && <div className={`alert alert-${mensaje.tipo}`} role={mensaje.tipo === 'danger' ? 'alert' : 'status'}>{mensaje.texto}</div>}
      {enlace && (
        <div className="alert alert-warning">
          <strong>Enlace de activación (un solo uso, vigencia 24 h).</strong> En producción se enviará por correo; aquí se muestra solo por la simulación:
          <div className="mt-2"><code className="user-select-all">{enlace}</code></div>
        </div>
      )}

      {form && (
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <h3 className="h5">{form.modo === 'crear' ? 'Nuevo usuario' : 'Editar usuario'}</h3>
            <form onSubmit={guardar} noValidate>
              <div className="row">
                <div className="col-md-6"><FormField label="Nombre" name="nombre" value={form.datos.nombre} onChange={set} error={errores.nombre} /></div>
                <div className="col-md-6"><FormField label="Apellido" name="apellido" value={form.datos.apellido} onChange={set} error={errores.apellido} /></div>
                <div className="col-md-8"><FormField label="Correo" name="correo" type="email" value={form.datos.correo} onChange={set} error={errores.correo} /></div>
                {form.modo === 'crear' && (
                  <div className="col-md-4">
                    <FormField label="Rol" name="rol" as="select" value={form.datos.rol} onChange={set} error={errores.rol}>
                      <option value="CLIENTE">Cliente</option>
                      <option value="ADMIN">Administrador</option>
                    </FormField>
                  </div>
                )}
              </div>
              <button className="btn btn-success me-2">Guardar</button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => setForm(null)}>Cancelar</button>
            </form>
          </div>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-light">
            <tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {usuarios.map((u) => {
              const esYo = u.id === yo.id;
              return (
                <tr key={u.id}>
                  <td>{u.nombre} {u.apellido} {esYo && <span className="badge text-bg-secondary">tú</span>}</td>
                  <td>{u.correo}</td>
                  <td>{u.rol === 'ADMIN' ? 'Administrador' : 'Cliente'}</td>
                  <td><span className={`badge text-bg-${BADGE[u.estado]}`}>{u.estado}</span></td>
                  <td className="text-nowrap">
                    <button className="btn btn-sm btn-outline-secondary me-2" disabled={esYo}
                      title={esYo ? 'No puedes editar tu propia cuenta aquí' : undefined}
                      onClick={() => { setForm({ modo: 'editar', id: u.id, datos: { nombre: u.nombre, apellido: u.apellido, correo: u.correo } }); setErrores({}); setEnlace(''); }}>
                      Editar
                    </button>
                    {u.estado === 'BLOQUEADO' ? (
                      <button className="btn btn-sm btn-outline-success" onClick={() => ejecutar(() => usersService.desbloquear(u.id), 'Usuario desbloqueado.')}>Desbloquear</button>
                    ) : (
                      <button className="btn btn-sm btn-outline-danger" disabled={esYo}
                        title={esYo ? 'No puedes bloquearte a ti mismo' : undefined}
                        onClick={() => ejecutar(() => usersService.bloquear(u.id), 'Usuario bloqueado.')}>Bloquear</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsuarios;
