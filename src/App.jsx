import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Inicio from './pages/Inicio';
import Catalogo from './pages/Catalogo';
import DetalleProducto from './pages/DetalleProducto';
import Carrito from './pages/Carrito';
import Checkout from './pages/Checkout';
import Auth from './pages/Auth';
import Contacto from './pages/Contacto';
import QuienesSomos from './pages/QuienesSomos';
import Resumen from './pages/Resumen';

function App() {
  return (
    <Router>
      <div className="d-flex flex-column min-vh-100"> 
        <Navbar />

        <main className="flex-grow-1 mb-5">
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/producto/:id" element={<DetalleProducto />} />
            <Route path="/carrito" element={<Carrito />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/contacto" element={<Contacto />} />
            <Route path="/quienes-somos" element={<QuienesSomos />} />
            <Route path="/resumen" element={<Resumen />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;