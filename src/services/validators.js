import { ApiError } from './mockDb';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const normalizarCorreo = (c) => String(c ?? '').trim().toLowerCase();

export function validarTexto(valor, { min = 1, max = 200 } = {}) {
  const v = String(valor ?? '').trim();
  if (v.length < min) return min <= 1 ? 'Este campo es obligatorio.' : `Mínimo ${min} caracteres.`;
  if (v.length > max) return `Máximo ${max} caracteres.`;
  return null;
}

export function validarCorreo(c) {
  const v = normalizarCorreo(c);
  if (!v) return 'El correo es obligatorio.';
  if (!EMAIL_RE.test(v)) return 'Ingresa un correo válido.';
  return null;
}

export function validarPassword(p) {
  if (typeof p !== 'string' || p.length < 8) return 'La contraseña debe tener al menos 8 caracteres.';
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) return 'Debe incluir letras y números.';
  return null;
}

export const esUrlImagen = (u) =>
  typeof u === 'string' && (/^https?:\/\/\S+$/i.test(u.trim()) || /^data:image\//i.test(u.trim()));

export const esEnlace = (u) =>
  typeof u === 'string' && (/^\/[\w\-/#?=&.]*$/.test(u.trim()) || /^https?:\/\/\S+$/i.test(u.trim()));

export const esTelefono = (t) => /^\+?[\d\s()-]{7,20}$/.test(String(t ?? '').trim());

export function lanzarSiHayErrores(errores) {
  if (Object.keys(errores).length) {
    throw new ApiError(400, 'Hay campos inválidos. Revisa el formulario.', errores);
  }
}
