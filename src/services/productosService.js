import { catalogoApi, ApiError } from './catalogoApi';

export { ApiError };

export const productosService = {
  // ---- Público (RF-20, RF-21, CC-06) ----
  async listarPublico({ page = 1, pageSize = 8 } = {}) {
    const { data } = await catalogoApi.get('/productos/', {
      params: { page, pageSize },
    });
    return data;
  },

  async obtenerPublico(id) {
    const { data } = await catalogoApi.get(`/productos/${encodeURIComponent(id)}/`);
    return data;
  },

  // ---- Administración (RF-16, RF-17, RF-18, RF-19) ----
  async listarAdmin() {
    const { data } = await catalogoApi.get('/admin/productos/');
    return data;
  },

  async crear(datos) {
    const { data } = await catalogoApi.post('/admin/productos/', datos);
    return data;
  },

  async editar(id, datos) {
    const { data } = await catalogoApi.put(`/admin/productos/${encodeURIComponent(id)}/`, datos);
    return data;
  },

  async cambiarEstado(id, activo) {
    const { data } = await catalogoApi.patch(`/admin/productos/${encodeURIComponent(id)}/estado/`, {
      activo: !!activo,
    });
    return data;
  },

  async ajustarStock(id, nuevoValor) {
    const { data } = await catalogoApi.post(`/admin/productos/${encodeURIComponent(id)}/stock/`, {
      stock_fisico: Number(nuevoValor),
    });
    return data;
  },

  async listarMovimientos() {
    const { data } = await catalogoApi.get('/admin/productos/movimientos/');
    return data;
  },
};
