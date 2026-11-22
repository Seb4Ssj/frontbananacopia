import { ApiError, delay, openDb, saveDb, authorize } from './mockDb';
import { esUrlImagen, lanzarSiHayErrores, validarTexto } from './validators';

const disponible = (p) => p.stock_fisico - p.stock_reservado;

// DTO público: no expone stock físico/reservado, solo disponibilidad (CC-06).
const toPublic = (p) => ({
  id: p.id, nombre: p.nombre, descripcion: p.descripcion, precio: p.precio, moneda: p.moneda,
  imagenes: p.imagenes, imagen: p.imagenes[0], disponible: Math.max(0, disponible(p)),
});

const toAdmin = (p) => ({ ...p, disponible: disponible(p) });

// RF-16 / RF-17 / RB-03 / RB-05
function validarProducto(d, { conStock }) {
  const e = {};
  const eN = validarTexto(d.nombre, { min: 1, max: 120 }); if (eN) e.nombre = eN;
  const eD = validarTexto(d.descripcion, { min: 1, max: 2000 }); if (eD) e.descripcion = eD;
  const precio = Number(d.precio);
  if (d.precio === '' || d.precio == null || !Number.isInteger(precio) || precio <= 0) {
    e.precio = 'El precio debe ser un entero positivo (CLP).';
  }
  if (conStock) {
    const s = Number(d.stock_fisico);
    if (d.stock_fisico === '' || d.stock_fisico == null || !Number.isInteger(s) || s < 0) {
      e.stock_fisico = 'El stock debe ser un entero mayor o igual a 0.';
    }
  }
  const imgs = Array.isArray(d.imagenes) ? d.imagenes.map((i) => String(i).trim()).filter(Boolean) : [];
  if (imgs.length < 4 || imgs.length > 6) e.imagenes = `Debes ingresar entre 4 y 6 imágenes (ingresaste ${imgs.length}).`;
  else if (imgs.some((i) => !esUrlImagen(i))) e.imagenes = 'Todas las imágenes deben ser URLs http(s) válidas.';
  lanzarSiHayErrores(e);
  return imgs;
}

export const productosService = {
  // ---- Público (RF-20, RF-21) ----
  async listarPublico({ page = 1, pageSize = 8 } = {}) {
    await delay();
    const db = await openDb();
    const size = Math.min(50, Math.max(1, Math.floor(Number(pageSize)) || 8)); // RNF-03
    const activos = db.productos.filter((p) => p.activo);
    const totalPages = Math.max(1, Math.ceil(activos.length / size));
    const pag = Math.min(totalPages, Math.max(1, Math.floor(Number(page)) || 1));
    return {
      items: activos.slice((pag - 1) * size, pag * size).map(toPublic),
      total: activos.length, page: pag, pageSize: size, totalPages,
    };
  },

  async obtenerPublico(id) {
    await delay();
    const db = await openDb();
    const p = db.productos.find((x) => x.id === id && x.activo);
    if (!p) throw new ApiError(404, 'Producto no encontrado.');
    return toPublic(p);
  },

  // ---- Administración ----
  async listarAdmin() {
    await delay();
    const db = await openDb();
    authorize(db, ['ADMIN']);
    return db.productos.map(toAdmin);
  },

  async crear(datos) {
    await delay();
    const db = await openDb();
    authorize(db, ['ADMIN']);
    const imagenes = validarProducto(datos, { conStock: true });
    const n = db.productos.reduce((m, p) => Math.max(m, parseInt(p.id.split('-')[1], 10) || 0), 0) + 1;
    const now = new Date().toISOString();
    const p = {
      id: `prod-${String(n).padStart(3, '0')}`,
      nombre: datos.nombre.trim(), descripcion: datos.descripcion.trim(),
      precio: Number(datos.precio), moneda: 'CLP',
      stock_fisico: Number(datos.stock_fisico), stock_reservado: 0,
      imagenes, activo: datos.activo !== false, creado_en: now, actualizado_en: now,
    };
    db.productos.push(p);
    saveDb(db);
    return toAdmin(p);
  },

  // El id es inmutable y el stock se ajusta solo con ajustarStock (RF-19).
  async editar(id, datos) {
    await delay();
    const db = await openDb();
    authorize(db, ['ADMIN']);
    const p = db.productos.find((x) => x.id === id);
    if (!p) throw new ApiError(404, 'Producto no encontrado.');
    const imagenes = validarProducto(datos, { conStock: false });
    p.nombre = datos.nombre.trim(); p.descripcion = datos.descripcion.trim();
    p.precio = Number(datos.precio); p.imagenes = imagenes;
    p.actualizado_en = new Date().toISOString();
    saveDb(db);
    return toAdmin(p);
  },

  // RF-18: no destruye el producto ni sus reservas.
  async cambiarEstado(id, activo) {
    await delay();
    const db = await openDb();
    authorize(db, ['ADMIN']);
    const p = db.productos.find((x) => x.id === id);
    if (!p) throw new ApiError(404, 'Producto no encontrado.');
    p.activo = !!activo;
    p.actualizado_en = new Date().toISOString();
    saveDb(db);
    return toAdmin(p);
  },

  // RF-19: entero >= 0, nunca por debajo del reservado; deja registro.
  async ajustarStock(id, nuevoValor) {
    await delay();
    const db = await openDb();
    const admin = authorize(db, ['ADMIN']);
    const p = db.productos.find((x) => x.id === id);
    if (!p) throw new ApiError(404, 'Producto no encontrado.');
    const nuevo = Number(nuevoValor);
    if (nuevoValor === '' || nuevoValor == null || !Number.isInteger(nuevo) || nuevo < 0) {
      throw new ApiError(400, 'Valor inválido.', { stock_fisico: 'Debe ser un entero mayor o igual a 0.' });
    }
    if (nuevo < p.stock_reservado) {
      throw new ApiError(409, 'Valor inválido.', {
        stock_fisico: `No puede ser menor al stock reservado (${p.stock_reservado}).`,
      });
    }
    db.movimientos.unshift({
      id: db.movimientos.length + 1, productoId: p.id, productoNombre: p.nombre,
      anterior: p.stock_fisico, nuevo, admin: admin.correo, fecha: new Date().toISOString(),
    });
    p.stock_fisico = nuevo;
    p.actualizado_en = new Date().toISOString();
    saveDb(db);
    return toAdmin(p);
  },

  async listarMovimientos() {
    await delay(80);
    const db = await openDb();
    authorize(db, ['ADMIN']);
    return db.movimientos;
  },
};
