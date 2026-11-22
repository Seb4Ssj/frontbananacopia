import { delay, openDb, saveDb, authorize, ApiError } from './mockDb';
import {
  esEnlace, esTelefono, esUrlImagen, lanzarSiHayErrores, validarCorreo, validarTexto,
} from './validators';

// Campos editables por sección y su validación (RF-02, RF-03).
const REGLAS = {
  inicio: {
    heroTitulo: { max: 80 }, heroTexto: { max: 300 }, bannerImagen: { tipo: 'imagen' },
    ctaTexto: { max: 30 }, ctaEnlace: { tipo: 'enlace' }, promoTexto: { max: 120, opcional: true },
  },
  quienes: { titulo: { max: 80 }, intro: { max: 400 }, mision: { max: 600 }, vision: { max: 600 } },
  contacto: { intro: { max: 300 }, direccion: { max: 150 }, correo: { tipo: 'correo' }, telefono: { tipo: 'telefono' } },
};

function validarCampo(valor, regla) {
  const v = String(valor ?? '').trim();
  if (!v && regla.opcional) return null;
  if (regla.tipo === 'imagen') return esUrlImagen(v) ? null : 'Debe ser una URL de imagen válida (http/https).';
  if (regla.tipo === 'enlace') return esEnlace(v) ? null : 'Debe ser una ruta (/catalogo) o una URL http(s).';
  if (regla.tipo === 'correo') return validarCorreo(v);
  if (regla.tipo === 'telefono') return esTelefono(v) ? null : 'Teléfono inválido (ej: +56 9 1234 5678).';
  return validarTexto(v, { min: 1, max: regla.max });
}

export const contenidoService = {
  async obtener() {
    await delay(80);
    const db = await openDb();
    return db.contenido;
  },

  // Datos inválidos no reemplazan lo existente.
  async actualizar(seccion, datos) {
    await delay();
    const db = await openDb();
    authorize(db, ['ADMIN']);
    const reglas = REGLAS[seccion];
    if (!reglas) throw new ApiError(404, 'Sección inexistente.');
    const errores = {};
    Object.entries(reglas).forEach(([campo, regla]) => {
      const err = validarCampo(datos[campo], regla);
      if (err) errores[campo] = err;
    });
    lanzarSiHayErrores(errores);
    const nuevo = {};
    Object.keys(reglas).forEach((c) => { nuevo[c] = String(datos[c] ?? '').trim(); });
    db.contenido[seccion] = nuevo;
    saveDb(db);
    return db.contenido;
  },
};
