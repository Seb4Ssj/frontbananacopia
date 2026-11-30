import axios from 'axios';

const BASE_URL =
  import.meta.env.VITE_GESTION_API_URL ||
  import.meta.env.VITE_API_GESTION_URL ||
  'http://127.0.0.1:8000/api/v1';
const ACCESS_KEY = 'bananascript_access';
const REFRESH_KEY = 'bananascript_refresh';
const USER_KEY = 'bananascript_user';

export const getAccessToken = () => localStorage.getItem(ACCESS_KEY);
export const setTokens = (access, refresh) => {
  if (access) localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
};
export const clearTokens = () => {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
};

// Usuario vigente validado por ms-gestion (/auth/me/). Lo usan los servicios que
// aún son simulados (productos, contenidos) para autorizar al admin real.
export const setCachedUser = (u) => localStorage.setItem(USER_KEY, JSON.stringify(u));
export const getCachedUser = () => {
  if (!getAccessToken()) return null;
  try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
};

export const normalizarUsuario = (u) => ({
  id: u.id,
  nombre: u.nombre,
  apellido: u.apellido,
  correo: u.email,
  rol: u.rol,
  estado: (u.state || 'ACTIVO').toUpperCase(),
  created: u.created,
  updated: u.updated,
});

export class GestionApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export const gestionApi = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

gestionApi.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

gestionApi.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status || 0;
    const data = err.response?.data || {};
    const raw = data.details && typeof data.details === 'object' ? data.details : data;
    const fields = {};

    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      for (const [k, v] of Object.entries(raw)) {
        if (!Array.isArray(v) && ['status', 'error_code', 'message', 'timestamp', 'error', 'mensaje', 'detail'].includes(k)) continue;
        const msg = Array.isArray(v) ? v[0] : typeof v === 'string' ? v : null;
        if (msg) fields[k === 'email' ? 'correo' : k] = msg;
      }
    }

    const message =
      data.error ||
      data.detail ||
      data.message ||
      (fields.non_field_errors) ||
      Object.values(fields)[0] ||
      'No se pudo conectar con el servidor.';

    return Promise.reject(new GestionApiError(status, message, fields));
  }
);
