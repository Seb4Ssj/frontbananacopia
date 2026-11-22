import { useContext } from 'react';
import { ContentContext } from '../contexts/ContentContext';

const QuienesSomos = () => {
  const { contenido } = useContext(ContentContext);
  const c = contenido?.quienes;
  if (!c) return <div className="text-center mt-5"><div className="spinner-border" role="status" /></div>;

  // Arreglo del equipo fundador para iterarlo fácilmente
  const equipo = [
    { nombre: 'Sebastián Pérez', rol: 'Scrum Master', iniciales: 'SP' },
    { nombre: 'Antonio Gómez', rol: 'Desarrollador Full-Stack', iniciales: 'AG' },
    { nombre: 'Bastian Ravilet', rol: 'Desarrollador Full-Stack', iniciales: 'BR' },
    { nombre: 'Ricardo Castro', rol: 'Desarrollador Full-Stack', iniciales: 'JC' },
    { nombre: 'Nicolas Olguin', rol: 'Desarrollador Full-Stack', iniciales: 'NO' }
  ];

  return (
    <div className="container mt-4 mb-5">
      {/* Sección Hero */}
      <div className="p-5 text-center bg-light rounded-3 shadow-sm mb-5">
        <h1 className="display-4 fw-bold text-primary">{c.titulo}</h1>
        <p className="lead text-muted mx-auto" style={{ maxWidth: '700px' }}>
          {c.intro}
        </p>
      </div>

      {/* Misión y Visión */}
      <div className="row g-4 mb-5">
        <div className="col-md-6">
          <div className="card h-100 border-0 shadow-sm">
            <div className="card-body p-4">
              <h3 className="text-primary mb-3">Nuestra Misión</h3>
              <p className="text-secondary">
                {c.mision}
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card h-100 border-0 shadow-sm">
            <div className="card-body p-4">
              <h3 className="text-primary mb-3">Nuestra Visión</h3>
              <p className="text-secondary">
                {c.vision}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sección del Equipo */}
      <h2 className="text-center mb-4">Conoce a nuestro equipo</h2>
      <div className="row row-cols-1 row-cols-sm-2 row-cols-md-4 g-4 text-center">
        {equipo.map((miembro, index) => (
          <div className="col" key={index}>
            <div className="card h-100 border-0 shadow-sm align-items-center pt-4 pb-3">
              {/* Avatar circular con iniciales */}
              <div 
                className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold fs-3 mb-3"
                style={{ width: '100px', height: '100px' }}
              >
                {miembro.iniciales}
              </div>
              <div className="card-body">
                <h5 className="card-title fw-bold">{miembro.nombre}</h5>
                <p className="card-text text-muted">{miembro.rol}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuienesSomos;