import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';
import { getAccessToken } from '../services/gestionApi';

export const CartContext = createContext();
const CART_KEY = 'uatech-cart';
const COMERCIO_URL = import.meta.env.VITE_COMERCIO_URL || 'http://127.0.0.1:8002';

const leerCarrito = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
};

const normalizarPayloadItems = (items) =>
  items.map((i) => ({
    producto_id: i.id ?? i.producto_id,
    cantidad: i.cantidad,
  }));

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [carrito, setCarrito] = useState(leerCarrito);
  const [calculoBackend, setCalculoBackend] = useState(null);
  const [calculando, setCalculando] = useState(false);
  const [avisoFusion, setAvisoFusion] = useState([]);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(carrito));
  }, [carrito]);

  const puedeComprar = !user || user.rol === 'CLIENTE';

  const calcularCarrito = useCallback(async (itemsOverride) => {
    const origen = Array.isArray(itemsOverride) ? itemsOverride : carrito;
    const payloadItems = normalizarPayloadItems(origen);
    setCalculando(true);
    try {
      const res = await fetch(`${COMERCIO_URL}/api/v1/carrito/calcular/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: payloadItems }),
      });
      const data = await res.json();
      if (res.ok) {
        setCalculoBackend(data);
      }
      return { ok: res.ok, data };
    } catch (err) {
      return { ok: false, error: err };
    } finally {
      setCalculando(false);
    }
  }, [carrito]);

  const fusionarCarrito = useCallback(async (itemsAnonimosOverride) => {
    const token = getAccessToken();
    const origen = Array.isArray(itemsAnonimosOverride) ? itemsAnonimosOverride : leerCarrito();
    if (!token) return { ok: false, motivo: 'sin_token' };

    try {
      const res = await fetch(`${COMERCIO_URL}/api/v1/carrito/fusionar/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items: normalizarPayloadItems(origen) }),
      });
      const data = await res.json();
      if (res.ok) {
        if (Array.isArray(data?.items)) {
          const itemsMap = data.items.map((item) => {
            const localMatch = origen.find((l) => (l.id ?? l.producto_id) === (item.producto_id ?? item.id));
            return {
              id: item.producto_id ?? item.id,
              nombre: item.nombre ?? localMatch?.nombre ?? `Producto #${item.producto_id ?? item.id}`,
              precio: item.precio_unitario_clp ?? item.precio ?? localMatch?.precio ?? 0,
              moneda: item.moneda ?? localMatch?.moneda ?? 'CLP',
              imagen: item.imagen ?? localMatch?.imagen,
              disponible: item.stock_disponible ?? item.disponible ?? localMatch?.disponible ?? 99,
              cantidad: item.cantidad ?? 1,
            };
          });
          setCarrito(itemsMap);
        }
        setCalculoBackend(data);
        if (data?.hubo_ajustes && Array.isArray(data?.ajustes)) {
          setAvisoFusion(data.ajustes);
        } else {
          setAvisoFusion([]);
        }
      }
      return { ok: res.ok, data };
    } catch (err) {
      return { ok: false, error: err };
    }
  }, []);

  const limpiarAvisoFusion = useCallback(() => {
    setAvisoFusion([]);
  }, []);

  useEffect(() => {
    const onLogin = () => {
      fusionarCarrito(leerCarrito());
    };
    window.addEventListener('bananascript:login', onLogin);
    return () => window.removeEventListener('bananascript:login', onLogin);
  }, [fusionarCarrito]);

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
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        moneda: producto.moneda,
        imagen: producto.imagen ?? producto.imagenes?.[0],
        disponible: producto.disponible,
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

  const totalLocal = carrito.reduce((t, i) => t + i.precio * i.cantidad, 0);
  const totalCarrito = typeof calculoBackend?.total_clp === 'number' ? calculoBackend.total_clp : totalLocal;

  // Se usa al confirmarse el pago (vista /pago/resultado).
  const vaciarCarrito = () => setCarrito([]);

  const totalUnidades = carrito.reduce((t, i) => t + i.cantidad, 0);

  return (
    <CartContext.Provider
      value={{
        carrito,
        calculoBackend,
        calculando,
        avisoFusion,
        limpiarAvisoFusion,
        agregarAlCarrito,
        actualizarCantidad,
        eliminarDelCarrito,
        vaciarCarrito,
        calcularCarrito,
        fusionarCarrito,
        totalCarrito,
        totalUnidades,
        puedeComprar,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};