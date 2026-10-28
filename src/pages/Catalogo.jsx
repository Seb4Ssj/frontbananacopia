import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import { productosService } from '../services/productosService';

const POR_PAGINA = 8; // el servicio limita a 50 como máximo (RNF-03)

const Catalogo = () => {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page')) || 1;
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    productosService.listarPublico({ page, pageSize: POR_PAGINA })
      .then((r) => { if (activo) { setData(r); setError(''); } })
      .catch(() => { if (activo) setError('No pudimos cargar el catálogo. Intenta nuevamente.'); });
    return () => { activo = false; };
  }, [page]);

  return (
    <div className="container mt-4">
      <h1 className="mb-4">Catálogo de Productos</h1>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {!data && !error && <div className="text-center"><div className="spinner-border" role="status" /></div>}

      {data && data.items.length === 0 && <p className="text-muted">No hay productos disponibles por ahora.</p>}

      {data && (
        <>
          <div className="row row-cols-1 row-cols-md-3 row-cols-lg-4 g-4">
            {data.items.map((p) => <ProductCard key={p.id} producto={p} />)}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onChange={(n) => setParams({ page: n })}
          />
        </>
      )}
    </div>
  );
};

export default Catalogo;
