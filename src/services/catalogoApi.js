import axios from 'axios';
import { getAccessToken } from './gestionApi';

const BASE_URL =
  import.meta.env.VITE_CATALOGO_API_URL ||
  import.meta.env.VITE_API_CATALOGO_URL ||
  'http://127.0.0.1:8001/api/v1';

export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export const catalogoApi = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

catalogoApi.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

catalogoApi.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status || 0;
    const data = err.response?.data || {};
    const raw = data.details && typeof data.details === 'object' ? data.details : data;
    const fields = {};

    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      for (const [k, v] of Object.entries(raw)) {
        if (['status', 'error_code', 'message', 'timestamp', 'error', 'mensaje', 'detail'].includes(k)) continue;
        const msg = Array.isArray(v) ? v[0] : typeof v === 'string' ? v : null;
        if (msg) fields[k] = msg;
      }
    }

    const message =
      data.error ||
      data.detail ||
      data.message ||
      fields.non_field_errors ||
      Object.values(fields)[0] ||
      'No se pudo conectar con el servicio de catálogo.';

    return Promise.reject(new ApiError(status, message, fields));
  }
);
