import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RequireAuth from './components/RequireAuth';
import Inicio from './pages/Inicio';
import Catalogo from './pages/Catalogo';
import DetalleProducto from './pages/DetalleProducto';
import Carrito from './pages/Carrito';
import Checkout from './pages/Checkout';
import Auth from './pages/Auth';
import Activar from './pages/Activar';
import Contacto from './pages/Contacto';
import QuienesSomos from './pages/QuienesSomos';
import Resumen from './pages/Resumen';
import PagoResultado from './pages/PagoResultado';
import NotFound from './pages/NotFound';
import AdminLayout from './pages/admin/AdminLayout';
import AdminResumen from './pages/admin/AdminResumen';
import AdminUsuarios from './pages/admin/AdminUsuarios';
import AdminProductos from './pages/admin/AdminProductos';
import AdminContenidos from './pages/admin/AdminContenidos';
import AdminContacto from './pages/admin/AdminContacto';

function App() {
  return (
    <Router>
      <div className="d-flex flex-column min-vh-100">
        <Navbar />

        <main className="flex-grow-1 mb-5">
          <Routes>
            {/* Públicas */}
            <Route path="/" element={<Inicio />} />
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/producto/:id" element={<DetalleProducto />} />
            <Route path="/carrito" element={<Carrito />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/activar-cuenta" element={<Activar />} />
            <Route path="/activar/:token" element={<Activar />} />
            <Route path="/contacto" element={<Contacto />} />
            <Route path="/quienes-somos" element={<QuienesSomos />} />

            {/* Solo clientes (pago y confirmación) */}
            <Route path="/checkout" element={<RequireAuth roles={['CLIENTE']}><Checkout /></RequireAuth>} />
            <Route path="/pago/resultado" element={<RequireAuth roles={['CLIENTE']}><PagoResultado /></RequireAuth>} />
            <Route path="/resumen" element={<RequireAuth roles={['CLIENTE']}><Resumen /></RequireAuth>} />

            {/* Solo administradores */}
            <Route path="/admin" element={<RequireAuth roles={['ADMIN']}><AdminLayout /></RequireAuth>}>
              <Route index element={<AdminResumen />} />
              <Route path="usuarios" element={<AdminUsuarios />} />
              <Route path="productos" element={<AdminProductos />} />
              <Route path="contenidos" element={<AdminContenidos />} />
              <Route path="contacto" element={<AdminContacto />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;
