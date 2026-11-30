import { useCallback, useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { usersService } from '../../services/usersService';
import FormField from '../../components/FormField';

const VACIO = { nombre: '', apellido: '', correo: '', rol: 'CLIENTE' };
const BADGE = { ACTIVO: 'success', BLOQUEADO: 'danger', PENDIENTE: 'warning' };
const MAX_CSV_BYTES = 1024 * 1024; // 1 MB

const formatearErroresFila = (fila) => {
  if (fila.errores && typeof fila.errores === 'object') {
    return Object.entries(fila.errores)
      .map(([campo, msgs]) => `${campo}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
      .join(' · ');
  }
  return fila.detalle || 'Error en la fila.';
};

const AdminUsuarios = () => {
  const { user: yo, refrescar } = useContext(AuthContext);
  const [usuarios, setUsuarios] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [form, setForm] = useState(null); // { modo: 'crear'|'editar', id?, datos }
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState(null); // { tipo, texto }
  const [cargando, setCargando] = useState(true);

  // Estado del modal de importación CSV (HU-05 / RF-12)
  const [modalCsv, setModalCsv] = useState(false);
  const [archivoCsv, setArchivoCsv] = useState(null);
  const [importandoCsv, setImportandoCsv] = useState(false);
  const [errorCsv, setErrorCsv] = useState('');
  const [resultadoCsv, setResultadoCsv] = useState(null);
  const [copiadoFila, setCopiadoFila] = useState(null);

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

  useEffect(() => {
    let activo = true;
    usersService.listar(filtroEstado)
      .then((data) => { if (activo) setUsuarios(data); })
      .catch((e) => {
        if (activo) {
          setMensaje({ tipo: 'danger', texto: e.message });
          if ([401, 403].includes(e.status)) refrescar();
        }
      })
      .finally(() => { if (activo) setCargando(false); });
    return () => { activo = false; };
  }, [filtroEstado, refrescar]);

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

  const abrirModalCsv = () => {
    setModalCsv(true);
    setArchivoCsv(null);
    setErrorCsv('');
    setResultadoCsv(null);
    setCopiadoFila(null);
  };

  const cerrarModalCsv = () => {
    if (importandoCsv) return;
    setModalCsv(false);
  };

  const handleArchivoCsvChange = (e) => {
    setErrorCsv('');
    const file = e.target.files?.[0] || null;
    if (file && file.size > MAX_CSV_BYTES) {
      setArchivoCsv(null);
      setErrorCsv('El archivo CSV no puede superar 1 MB.');
      return;
    }
    setArchivoCsv(file);
  };

  const handleImportarCsv = async (e) => {
    e.preventDefault();
    setErrorCsv('');
    setResultadoCsv(null);
    setCopiadoFila(null);

    if (!archivoCsv) {
      setErrorCsv('Debes seleccionar un archivo .csv.');
      return;
    }

    setImportandoCsv(true);
    try {
      const data = await usersService.importarCsv(archivoCsv);
      setResultadoCsv(data);
      if (data?.creados > 0) {
        await cargar();
      }
    } catch (err) {
      setErrorCsv(err.message || 'No se pudo procesar el archivo CSV.');
      if ([401, 403].includes(err.status)) refrescar();
    } finally {
      setImportandoCsv(false);
    }
  };

  const copiarEnlace = async (fila, enlace) => {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiadoFila(fila);
      setTimeout(() => setCopiadoFila((prev) => (prev === fila ? null : prev)), 2000);
    } catch {
      // Si el navegador bloquea clipboard, el usuario igual tiene el enlace visible
    }
  };

  const set = (e) => setForm({ ...form, datos: { ...form.datos, [e.target.name]: e.target.value } });

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h4 mb-0">Usuarios</h2>
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <select
            className="form-select form-select-sm w-auto"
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
            type="button"
            className="btn btn-outline-primary text-nowrap"
            onClick={abrirModalCsv}
          >
            Importar CSV
          </button>
          <button
            type="button"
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

      {modalCsv && (
        <>
          <div className="modal-backdrop fade show" onClick={cerrarModalCsv} />
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-importar-csv-titulo"
          >
            <div className="modal-dialog modal-lg modal-dialog-scrollable">
              <div className="modal-content">
                <div className="modal-header">
                  <h3 className="modal-title h5" id="modal-importar-csv-titulo">
                    Importar usuarios desde CSV
                  </h3>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Cerrar"
                    onClick={cerrarModalCsv}
                    disabled={importandoCsv}
                  />
                </div>

                <div className="modal-body">
                  <p className="small text-muted mb-3">
                    Sube un archivo <strong>.csv</strong> codificado en <strong>UTF-8</strong> (máx. 1 MB y 200 filas)
                    con columnas <code>nombre</code>, <code>apellido</code>, <code>email</code> y opcionalmente{' '}
                    <code>rol</code> (<code>CLIENTE</code> o <code>ADMIN</code>; por defecto <code>CLIENTE</code>).
                    Sin columna de contraseña: cada cuenta válida quedará pendiente con enlace de activación de 24 h.
                  </p>

                  {errorCsv && (
                    <div className="alert alert-danger" role="alert">
                      {errorCsv}
                    </div>
                  )}

                  <form onSubmit={handleImportarCsv} noValidate>
                    <div className="mb-3">
                      <label htmlFor="f-csv-usuarios" className="form-label">Archivo CSV</label>
                      <input
                        id="f-csv-usuarios"
                        type="file"
                        className="form-control"
                        accept=".csv,text/csv"
                        onChange={handleArchivoCsvChange}
                        disabled={importandoCsv}
                      />
                    </div>

                    <div className="d-flex gap-2">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={importandoCsv || !archivoCsv}
                      >
                        {importandoCsv ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                            Importando...
                          </>
                        ) : (
                          'Subir e importar'
                        )}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={cerrarModalCsv}
                        disabled={importandoCsv}
                      >
                        Cerrar
                      </button>
                    </div>
                  </form>

                  {resultadoCsv && (
                    <div className="mt-4">
                      <div className="d-flex flex-wrap gap-2 mb-3">
                        <span className="badge text-bg-secondary fs-6">
                          Total filas: {resultadoCsv.total_filas ?? 0}
                        </span>
                        <span className="badge text-bg-success fs-6">
                          Creados: {resultadoCsv.creados ?? 0}
                        </span>
                        <span className="badge text-bg-danger fs-6">
                          Errores: {resultadoCsv.errores ?? 0}
                        </span>
                      </div>

                      {Array.isArray(resultadoCsv.resultados) && resultadoCsv.resultados.length > 0 && (
                        <div className="table-responsive">
                          <table className="table table-sm table-bordered align-middle mb-0">
                            <thead className="table-light">
                              <tr>
                                <th>Fila</th>
                                <th>Correo</th>
                                <th>Estado</th>
                                <th>Detalle / Enlace de activación</th>
                              </tr>
                            </thead>
                            <tbody>
                              {resultadoCsv.resultados.map((r, idx) => (
                                <tr key={`${r.fila}-${r.email}-${idx}`}>
                                  <td className="text-nowrap">{r.fila}</td>
                                  <td>{r.email || '—'}</td>
                                  <td className="text-nowrap">
                                    <span className={`badge text-bg-${r.estado === 'creado' ? 'success' : 'danger'}`}>
                                      {r.estado === 'creado' ? 'Creado' : 'Error'}
                                    </span>
                                  </td>
                                  <td className="small">
                                    {r.estado === 'creado' ? (
                                      <div className="d-flex flex-column gap-1">
                                        {r.enlace_activacion && (
                                          <div className="d-flex align-items-center gap-2 flex-wrap">
                                            <a
                                              href={r.enlace_activacion}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="text-break"
                                            >
                                              Enlace de activación
                                            </a>
                                            <button
                                              type="button"
                                              className="btn btn-outline-secondary btn-sm py-0 px-2"
                                              onClick={() => copiarEnlace(r.fila, r.enlace_activacion)}
                                            >
                                              {copiadoFila === r.fila ? 'Copiado' : 'Copiar'}
                                            </button>
                                          </div>
                                        )}
                                        {r.advertencia && (
                                          <span className="text-warning-emphasis">{r.advertencia}</span>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-danger">{formatearErroresFila(r)}</span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminUsuarios;
