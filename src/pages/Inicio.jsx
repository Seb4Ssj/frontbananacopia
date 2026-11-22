import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ContentContext } from '../contexts/ContentContext';
import { productosService } from '../services/productosService';
import ProductCard from '../components/ProductCard';

// Los bloques se leen del contenido administrable (RF-02): sin tocar código.
const EnlaceCta = ({ to, children }) =>
  /^https?:/i.test(to)
    ? <a href={to} className="btn btn-primary btn-lg" target="_blank" rel="noreferrer">{children}</a>
    : <Link to={to} className="btn btn-primary btn-lg">{children}</Link>;

const Inicio = () => {
  const { contenido } = useContext(ContentContext);
  const [destacados, setDestacados] = useState([]);

  useEffect(() => {
    productosService.listarPublico({ page: 1, pageSize: 4 }).then((r) => setDestacados(r.items));
  }, []);

  if (!contenido) return <div className="text-center mt-5"><div className="spinner-border" role="status" /></div>;
  const c = contenido.inicio;

  return (
    <div>
      {c.promoTexto && (
        <div className="bg-warning-subtle text-center py-2 small fw-semibold">{c.promoTexto}</div>
      )}

      <section
        className="text-white d-flex align-items-center"
        style={{
          minHeight: '340px',
          backgroundImage: `linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.55)), url(${c.bannerImagen})`,
          backgroundSize: 'cover', backgroundPosition: 'center',
        }}
      >
        <div className="container py-5">
          <h1 className="display-5 fw-bold">{c.heroTitulo}</h1>
          <p className="lead col-lg-7 px-0">{c.heroTexto}</p>
          <EnlaceCta to={c.ctaEnlace}>{c.ctaTexto}</EnlaceCta>
        </div>
      </section>

      <section className="container mt-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h3 mb-0">Productos destacados</h2>
          <Link to="/catalogo">Ver todo</Link>
        </div>
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
          {destacados.map((p) => <ProductCard key={p.id} producto={p} />)}
        </div>
      </section>
    </div>
  );
};

export default Inicio;
