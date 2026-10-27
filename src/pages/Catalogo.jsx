import ProductCard from '../components/ProductCard';

const Catalogo = () => {
  // Datos de prueba temporales (Mocks)
  const productosPrueba = [
    {
      id: "prod-001",
      nombre: "Microcontrolador ESP32",
      precio: 6500,
      moneda: "CLP",
      stock_fisico: 15,
      imagen: "https://placehold.co/400x300/e3f2fd/084298?text=ESP32"
    },
    {
      id: "prod-002",
      nombre: "Sensor de Humedad DHT11",
      precio: 2000,
      moneda: "CLP",
      stock_fisico: 50,
      imagen: "https://placehold.co/400x300/e3f2fd/084298?text=DHT11"
    },
    {
      id: "prod-003",
      nombre: "Motor Paso a Paso NEMA 17",
      precio: 12000,
      moneda: "CLP",
      stock_fisico: 0,
      imagen: "https://placehold.co/400x300/e3f2fd/084298?text=NEMA+17"
    },
    {
      id: "prod-004",
      nombre: "Raspberry Pi 4 Model B",
      precio: 85000,
      moneda: "CLP",
      stock_fisico: 3,
      imagen: "https://placehold.co/400x300/e3f2fd/084298?text=Raspberry+Pi"
    }
  ];

  return (
    <div>
      <h1 className="mb-4">Catálogo de Productos</h1>
      
      {/* Cuadrícula responsiva de Bootstrap: 1 columna en móviles, 3 en tablets, 4 en escritorio */}
      <div className="row row-cols-1 row-cols-md-3 row-cols-lg-4 g-4">
        {productosPrueba.map((producto) => (
          <ProductCard key={producto.id} producto={producto} />
        ))}
      </div>
    </div>
  );
};

export default Catalogo;