import { createContext, useContext, useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();
const CART_KEY = 'uatech-cart';

const leerCarrito = () => {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; }
};

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [carrito, setCarrito] = useState(leerCarrito);

  // El carrito anónimo persiste en el navegador y sobrevive al login/registro (RF-26).
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(carrito));
  }, [carrito]);

  // Los administradores no compran (RF-10).
  const puedeComprar = !user || user.rol === 'CLIENTE';

  const agregarAlCarrito = (producto, cantidad = 1) => {
    if (!puedeComprar) return { ok: false, mensaje: 'Las cuentas administradoras no pueden comprar.' };
    if (!Number.isInteger(cantidad) || cantidad < 1) return { ok: false, mensaje: 'Cantidad inválida.' };
    if (producto.disponible <= 0) return { ok: false, mensaje: 'Producto agotado.' };
    setCarrito((prev) => {
      const existente = prev.find((i) => i.id === producto.id);
      if (existente) {
        return prev.map((i) =>
          i.id === producto.id
            ? { ...i, disponible: producto.disponible, cantidad: Math.min(producto.disponible, i.cantidad + cantidad) }
            : i
        );
      }
      return [...prev, {
        id: producto.id, nombre: producto.nombre, precio: producto.precio, moneda: producto.moneda,
        imagen: producto.imagen ?? producto.imagenes?.[0], disponible: producto.disponible,
        cantidad: Math.min(producto.disponible, cantidad),
      }];
    });
    return { ok: true };
  };

  const actualizarCantidad = (id, nuevaCantidad) => {
    if (!Number.isInteger(nuevaCantidad) || nuevaCantidad < 1) return;
    setCarrito((prev) =>
      prev.map((i) => (i.id === id ? { ...i, cantidad: Math.min(i.disponible, nuevaCantidad) } : i))
    );
  };

  const eliminarDelCarrito = (id) => setCarrito((prev) => prev.filter((i) => i.id !== id));

  // Se usa al confirmarse el pago (vista /pago/resultado).
  const vaciarCarrito = () => setCarrito([]);

  const totalCarrito = carrito.reduce((t, i) => t + i.precio * i.cantidad, 0);
  const totalUnidades = carrito.reduce((t, i) => t + i.cantidad, 0);

  return (
    <CartContext.Provider
      value={{
        carrito, agregarAlCarrito, actualizarCantidad, eliminarDelCarrito, vaciarCarrito,
        totalCarrito, totalUnidades, puedeComprar,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
