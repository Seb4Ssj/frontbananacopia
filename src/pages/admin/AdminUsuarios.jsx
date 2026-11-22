import { useCallback, useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { usersService } from '../../services/usersService';
import FormField from '../../components/FormField';

const VACIO = { nombre: '', apellido: '', correo: '', rol: 'CLIENTE' };
const BADGE = { ACTIVO: 'success', BLOQUEADO: 'danger', PENDIENTE: 'warning' };

const AdminUsuarios = () => {
  const { user: yo, refrescar } = useContext(AuthContext);
  const [usuarios, setUsuarios] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [form, setForm] = useState(null); // { modo: 'crear'|'editar', id?, datos }
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState(null); // { tipo, texto }
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      setUsuarios(await usersService.listar(filtroEstado));
    } catch (e) {
      setMensaje({ tipo: 'danger', texto: e.message });
      if ([401, 403].includes(e.status)) refrescar();
    } finally {
      setCargando(false);
    }
  }, [filtroEstado, refrescar]);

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
    setErrores({});
    setMensaje(null);
    try {
      if (form.modo === 'crear') {
        const r = await usersService.crear(form.datos);
        setMensaje({ tipo: 'success', texto: r.mensaje || 'Usuario creado. Se envió el enlace de activación por correo.' });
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
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h4 mb-0">Usuarios</h2>
        <div className="d-flex gap-2 align-items-center">
          <select
            className="form-select form-select-sm"
            aria-label="Filtrar por estado"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
          >
            <option value="">Todos los estados</option>
            <option value="Activo">Activos</option>
            <option value="Pendiente">Pendientes</option>
            <option value="Bloqueado">Bloqueados</option>
          </select>
          <button
            className="btn btn-primary text-nowrap"
            onClick={() => { setForm({ modo: 'crear', datos: VACIO }); setErrores({}); setMensaje(null); }}
          >
            Crear usuario
          </button>
        </div>
      </div>

      {mensaje && (
        <div className={`alert alert-${mensaje.tipo}`} role={mensaje.tipo === 'danger' ? 'alert' : 'status'}>
          {mensaje.texto}
        </div>
      )}

      {form && (
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <h3 className="h5">{form.modo === 'crear' ? 'Nuevo usuario' : 'Editar usuario'}</h3>
            <form onSubmit={guardar} noValidate>
              <div className="row">
                <div className="col-md-6">
                  <FormField label="Nombre" name="nombre" value={form.datos.nombre} onChange={set} error={errores.nombre} />
                </div>
                <div className="col-md-6">
                  <FormField label="Apellido" name="apellido" value={form.datos.apellido} onChange={set} error={errores.apellido} />
                </div>
                <div className="col-md-8">
                  <FormField label="Correo" name="correo" type="email" value={form.datos.correo} onChange={set} error={errores.correo} />
                </div>
                <div className="col-md-4">
                  <FormField label="Rol" name="rol" as="select" value={form.datos.rol} onChange={set} error={errores.rol}>
                    <option value="CLIENTE">Cliente</option>
                    <option value="ADMIN">Administrador</option>
                  </FormField>
                </div>
              </div>
              {form.modo === 'crear' && (
                <p className="small text-muted mb-3">
                  El usuario quedará en estado Pendiente y recibirá un enlace de activación válido por 24 horas en su correo.
                </p>
              )}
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
            {cargando ? (
              <tr><td colSpan="5" className="text-center text-muted py-4">Cargando usuarios...</td></tr>
            ) : usuarios.length === 0 ? (
              <tr><td colSpan="5" className="text-center text-muted py-4">No hay usuarios para mostrar.</td></tr>
            ) : (
              usuarios.map((u) => {
                const esYo = yo && (u.id === yo.id || u.correo === yo.correo);
                return (
                  <tr key={u.id}>
                    <td>{u.nombre} {u.apellido} {esYo && <span className="badge text-bg-secondary">tú</span>}</td>
                    <td>{u.correo}</td>
                    <td>{u.rol === 'ADMIN' ? 'Administrador' : 'Cliente'}</td>
                    <td><span className={`badge text-bg-${BADGE[u.estado] || 'secondary'}`}>{u.estado}</span></td>
                    <td className="text-nowrap">
                      <button
                        className="btn btn-sm btn-outline-secondary me-2"
                        onClick={() => {
                          setForm({ modo: 'editar', id: u.id, datos: { nombre: u.nombre, apellido: u.apellido, correo: u.correo, rol: u.rol } });
                          setErrores({});
                          setMensaje(null);
                        }}
                      >
                        Editar
                      </button>
                      {u.estado === 'PENDIENTE' && (
                        <button
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => ejecutar(() => usersService.reenviarActivacion(u.id), 'Se envió un nuevo enlace de activación.')}
                        >
                          Reenviar enlace
                        </button>
                      )}
                      {u.estado === 'BLOQUEADO' ? (
                        <button
                          className="btn btn-sm btn-outline-success"
                          onClick={() => ejecutar(() => usersService.desbloquear(u.id), 'Usuario desbloqueado.')}
                        >
                          Desbloquear
                        </button>
                      ) : (
                        <button
                          className="btn btn-sm btn-outline-danger"
                          disabled={esYo}
                          title={esYo ? 'No puedes bloquearte a ti mismo' : undefined}
                          onClick={() => ejecutar(() => usersService.bloquear(u.id), 'Usuario bloqueado.')}
                        >
                          Bloquear
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsuarios;
