import axios from 'axios';
import { getAccessToken } from './gestionApi';

const BASE_URL = import.meta.env.VITE_COMERCIO_API_URL || 'http://localhost:8002';

export class ComercioApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

const comercioApi = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

comercioApi.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

comercioApi.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status || 0;
    const data = err.response?.data || {};
    const raw = data.details && typeof data.details === 'object' ? data.details : data;
    const fields = {};

    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      for (const [key, value] of Object.entries(raw)) {
        if (['status', 'error_code', 'message', 'timestamp', 'error', 'mensaje', 'detail'].includes(key)) continue;
        const message = Array.isArray(value) ? value[0] : typeof value === 'string' ? value : null;
        if (message) fields[key === 'email' ? 'correo' : key] = message;
      }
    }

    const message =
      data.error ||
      data.detail ||
      data.message ||
      fields.non_field_errors ||
      Object.values(fields)[0] ||
      'No se pudo conectar con el servidor.';

    return Promise.reject(new ComercioApiError(status, message, fields));
  }
);

export const ordenesService = {
  async iniciarCheckout(datosCheckout) {
    const { data } = await comercioApi.post('/api/comercio/checkout/', datosCheckout);
    return data;
  },

  async cerrarOrden(ordenId, estado) {
    const { data } = await comercioApi.post(
      `/api/comercio/ordenes/${ordenId}/cerrar/`,
      { estado }
    );
    return data;
  },
};