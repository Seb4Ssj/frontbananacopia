import { useContext, useState } from 'react';
import { ContentContext } from '../contexts/ContentContext';

const Contacto = () => {
  const { contenido } = useContext(ContentContext);
  const c = contenido?.contacto;
  const [mensaje, setMensaje] = useState({
    nombre: '',
    correo: '',
    asunto: '',
    contenido: ''
  });

  const handleChange = (e) => {
    setMensaje({ ...mensaje, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`¡Mensaje enviado correctamente, ${mensaje.nombre}!\nTe responderemos a ${mensaje.correo} a la brevedad.`);
    setMensaje({ nombre: '', correo: '', asunto: '', contenido: '' });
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
            <form onSubmit={handleSubmit}>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label">Nombre Completo</label>
                  <input type="text" className="form-control" name="nombre" value={mensaje.nombre} onChange={handleChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Correo Electrónico</label>
                  <input type="email" className="form-control" name="correo" value={mensaje.correo} onChange={handleChange} required />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Asunto</label>
                <select className="form-select" name="asunto" value={mensaje.asunto} onChange={handleChange} required>
                  <option value="">Selecciona el motivo de tu consulta...</option>
                  <option value="ventas">Consulta de stock / Ventas</option>
                  <option value="soporte">Soporte Técnico (Componentes)</option>
                  <option value="envios">Problemas con un envío</option>
                  <option value="otros">Otros</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="form-label">Mensaje</label>
                <textarea 
                  className="form-control" 
                  name="contenido" 
                  rows="6" 
                  value={mensaje.contenido} 
                  onChange={handleChange} 
                  required
                  placeholder="¿En qué te podemos ayudar el día de hoy?"
                ></textarea>
              </div>

              <button type="submit" className="btn btn-primary btn-lg w-100">
                Enviar Mensaje
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contacto;