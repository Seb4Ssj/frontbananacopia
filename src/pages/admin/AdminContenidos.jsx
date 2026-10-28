import { useContext, useState } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { ContentContext } from '../../contexts/ContentContext';
import { contenidoService } from '../../services/contenidoService';
import FormField from '../../components/FormField';

// Campos editables por sección. Las validaciones reales están en contenidoService.
const SECCIONES = {
  inicio: {
    titulo: 'Página de inicio',
    campos: [
      { name: 'heroTitulo', label: 'Título principal' },
      { name: 'heroTexto', label: 'Texto de apoyo', as: 'textarea', rows: 3 },
      { name: 'bannerImagen', label: 'Imagen del banner (URL)' },
      { name: 'ctaTexto', label: 'Texto del botón' },
      { name: 'ctaEnlace', label: 'Enlace del botón', help: 'Ej: /catalogo o https://...' },
      { name: 'promoTexto', label: 'Franja promocional (opcional)' },
    ],
  },
  quienes: {
    titulo: 'Quiénes somos',
    campos: [
      { name: 'titulo', label: 'Título' },
      { name: 'intro', label: 'Introducción', as: 'textarea', rows: 3 },
      { name: 'mision', label: 'Misión', as: 'textarea', rows: 3 },
      { name: 'vision', label: 'Visión', as: 'textarea', rows: 3 },
    ],
  },
  contacto: {
    titulo: 'Contacto',
    campos: [
      { name: 'intro', label: 'Texto introductorio', as: 'textarea', rows: 2 },
      { name: 'direccion', label: 'Dirección' },
      { name: 'correo', label: 'Correo de contacto', type: 'email' },
      { name: 'telefono', label: 'Teléfono' },
    ],
  },
};

const FormSeccion = ({ clave, inicial, onGuardado }) => {
  const { refrescar } = useContext(AuthContext);
  const [datos, setDatos] = useState(inicial);
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState(null);
  const def = SECCIONES[clave];

  const guardar = async (e) => {
    e.preventDefault();
    setErrores({}); setMensaje(null);
    try {
      await contenidoService.actualizar(clave, datos);
      await onGuardado();
      setMensaje({ tipo: 'success', texto: 'Cambios publicados.' });
    } catch (err) {
      setErrores(err.fields || {});
      setMensaje({ tipo: 'danger', texto: err.message });
      if ([401, 403].includes(err.status)) refrescar();
    }
  };

  return (
    <form onSubmit={guardar} noValidate>
      {mensaje && <div className={`alert alert-${mensaje.tipo}`} role={mensaje.tipo === 'danger' ? 'alert' : 'status'}>{mensaje.texto}</div>}
      {def.campos.map(({ name, label, ...rest }) => (
        <FormField key={name} label={label} name={name} value={datos[name] ?? ''} error={errores[name]}
          onChange={(e) => setDatos({ ...datos, [e.target.name]: e.target.value })} {...rest} />
      ))}
      <button className="btn btn-success">Guardar y publicar</button>
    </form>
  );
};

const AdminContenidos = () => {
  const { contenido, recargar } = useContext(ContentContext);
  const [tab, setTab] = useState('inicio');
  if (!contenido) return <div className="spinner-border" role="status" />;

  return (
    <div>
      <h2 className="h4 mb-3">Contenidos</h2>
      <p className="text-muted small">Los cambios se publican al guardar y se ven de inmediato en el sitio. Los datos inválidos no reemplazan lo existente.</p>
      <ul className="nav nav-tabs mb-3">
        {Object.entries(SECCIONES).map(([k, s]) => (
          <li className="nav-item" key={k}>
            <button className={`nav-link ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{s.titulo}</button>
          </li>
        ))}
      </ul>
      {/* key fuerza a reiniciar el formulario al cambiar de sección */}
      <FormSeccion key={tab} clave={tab} inicial={contenido[tab]} onGuardado={recargar} />
    </div>
  );
};

export default AdminContenidos;
