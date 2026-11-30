import { NavLink, Outlet } from 'react-router-dom';

const AdminLayout = () => (
  <div className="container mt-4">
    <h1 className="h3 mb-3">Panel de administración</h1>
    <ul className="nav nav-pills mb-4" aria-label="Secciones de administración">
      {[
        ['/admin', 'Resumen', true],
        ['/admin/usuarios', 'Usuarios'],
        ['/admin/productos', 'Productos'],
        ['/admin/contenidos', 'Contenidos'],
        ['/admin/contacto', 'Contacto'],
      ].map(([to, label, end]) => (
        <li className="nav-item" key={to}>
          <NavLink to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>{label}</NavLink>
        </li>
      ))}
    </ul>
    <Outlet />
  </div>
);

export default AdminLayout;
