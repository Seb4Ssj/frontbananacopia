import { useCallback, useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { listarMensajesContacto } from '../../services/contactoService';

const formatearFecha = (iso) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('es-CL', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
};

const AdminContacto = () => {
  const { refrescar } = useContext(AuthContext);
  const [mensajes, setMensajes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const data = await listarMensajesContacto();
      setMensajes(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || 'No se pudieron cargar los mensajes de contacto.');
      if ([401, 403].includes(e.status)) refrescar();
    } finally {
      setCargando(false);
    }
  }, [refrescar]);

  useEffect(() => {
    let activo = true;
    listarMensajesContacto()
      .then((data) => {
        if (activo) {
          setMensajes(Array.isArray(data) ? data : []);
          setError('');
        }
      })
      .catch((e) => {
        if (activo) {
          setError(e.message || 'No se pudieron cargar los mensajes de contacto.');
          if ([401, 403].includes(e.status)) refrescar();
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => { activo = false; };
  }, [refrescar]);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h4 mb-0">
          Mensajes de contacto{' '}
          {!cargando && !error && (
            <span className="badge text-bg-secondary">{mensajes.length}</span>
          )}
        </h2>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          onClick={cargar}
          disabled={cargando}
        >
          {cargando ? 'Actualizando...' : 'Actualizar'}
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {cargando ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando mensajes...</span>
          </div>
        </div>
      ) : mensajes.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center text-muted py-5">
            No hay mensajes de contacto recibidos.
          </div>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {mensajes.map((m) => (
            <div key={m.id} className="card border-0 shadow-sm">
              <div className="card-body">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <h3 className="h6 mb-1 fw-bold">
                      {m.nombre}{' '}
                      <a href={`mailto:${m.correo}`} className="fw-normal text-decoration-none">
                        &lt;{m.correo}&gt;
                      </a>
                    </h3>
                    {m.asunto && (
                      <span className="badge text-bg-light border text-dark">
                        {m.asunto}
                      </span>
                    )}
                  </div>
                  <small className="text-muted text-nowrap">
                    {formatearFecha(m.fecha_creacion)}
                  </small>
                </div>
                <p className="mb-0 mt-2" style={{ whiteSpace: 'pre-wrap' }}>
                  {m.mensaje}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminContacto;
