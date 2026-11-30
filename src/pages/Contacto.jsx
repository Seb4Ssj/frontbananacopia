import { useContext, useState } from 'react';
import { ContentContext } from '../contexts/ContentContext';
import FormField from '../components/FormField';
import { enviarMensajeContacto } from '../services/contactoService';

const FORM_INICIAL = {
  nombre: '',
  correo: '',
  asunto: '',
  mensaje: '',
};

const Contacto = () => {
  const { contenido } = useContext(ContentContext);
  const c = contenido?.contacto;

  const [form, setForm] = useState(FORM_INICIAL);
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [confirmacion, setConfirmacion] = useState('');
  const [errorGeneral, setErrorGeneral] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errores[name]) {
      setErrores((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrores({});
    setConfirmacion('');
    setErrorGeneral('');
    setEnviando(true);

    try {
      const res = await enviarMensajeContacto(form);
      setConfirmacion(res?.mensaje || 'Mensaje enviado correctamente. Te responderemos a la brevedad.');
      setForm(FORM_INICIAL);
    } catch (err) {
      const fields = err.fields || {};
      setErrores(fields);
      if (!Object.keys(fields).length) {
        setErrorGeneral(err.message || 'No se pudo enviar el mensaje. Intenta nuevamente.');
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="container mt-4 mb-5">
      <h1 className="text-center fw-bold mb-3">Contáctanos</h1>
      {c && (
        <div className="text-center text-muted mb-5">
          <p>{c.intro}</p>
          <p className="mb-0">{c.direccion} · {c.correo} · {c.telefono}</p>
        </div>
      )}

      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-7">
          <div className="card border-0 shadow-sm p-4">
            <h4 className="mb-4 text-center">Envíanos un mensaje</h4>

            {confirmacion && (
              <div className="alert alert-success" role="status">
                {confirmacion}
              </div>
            )}

            {errorGeneral && (
              <div className="alert alert-danger" role="alert">
                {errorGeneral}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="row">
                <div className="col-md-6">
                  <FormField
                    label="Nombre Completo"
                    name="nombre"
                    type="text"
                    value={form.nombre}
                    onChange={handleChange}
                    error={errores.nombre}
                    disabled={enviando}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <FormField
                    label="Correo Electrónico"
                    name="correo"
                    type="email"
                    value={form.correo}
                    onChange={handleChange}
                    error={errores.correo}
                    disabled={enviando}
                    required
                  />
                </div>
              </div>

              <FormField
                label="Asunto (opcional)"
                name="asunto"
                as="select"
                value={form.asunto}
                onChange={handleChange}
                error={errores.asunto}
                disabled={enviando}
              >
                <option value="">Selecciona el motivo de tu consulta...</option>
                <option value="Consulta de stock / Ventas">Consulta de stock / Ventas</option>
                <option value="Soporte Técnico (Componentes)">Soporte Técnico (Componentes)</option>
                <option value="Problemas con un envío">Problemas con un envío</option>
                <option value="Otros">Otros</option>
              </FormField>

              <FormField
                label="Mensaje"
                name="mensaje"
                as="textarea"
                rows="6"
                value={form.mensaje}
                onChange={handleChange}
                error={errores.mensaje}
                disabled={enviando}
                placeholder="¿En qué te podemos ayudar el día de hoy?"
                help="Debe tener entre 10 y 2000 caracteres."
                required
              />

              <button type="submit" className="btn btn-primary btn-lg w-100" disabled={enviando}>
                {enviando ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                    Enviando...
                  </>
                ) : (
                  'Enviar Mensaje'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contacto;
