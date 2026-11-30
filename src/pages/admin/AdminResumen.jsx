import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { usersService } from '../../services/usersService';
import { productosService } from '../../services/productosService';

const AdminResumen = () => {
  const { user } = useContext(AuthContext);
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    Promise.all([usersService.listar(), productosService.listarAdmin()])
      .then(([u, p]) => setDatos({ u, p }))
      .catch(() => setDatos(null));
  }, []);

  return (
    <div>
      <p>Bienvenido/a, <strong>{user.nombre} {user.apellido}</strong>.</p>
      {datos && (
        <div className="row g-3 mb-4">
          {[
            ['Usuarios', datos.u.length],
            ['Usuarios bloqueados', datos.u.filter((x) => x.estado === 'BLOQUEADO').length],
            ['Productos', datos.p.length],
            ['Productos inactivos', datos.p.filter((x) => !x.activo).length],
          ].map(([t, n]) => (
            <div className="col-6 col-md-3" key={t}>
              <div className="card shadow-sm border-0 text-center p-3">
                <div className="fs-2 fw-bold">{n}</div>
                <div className="text-muted small">{t}</div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="alert alert-success small mb-0">
        Panel conectado al backend real: Usuarios y Contenidos en <code>ms-gestion</code> (Neon) y Productos en <code>ms-catalogo</code> (MongoDB Atlas).
      </div>
    </div>
  );
};

export default AdminResumen;
